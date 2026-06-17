/**
 * Video controller — business logic for video processing and management.
 */

const Video = require("../models/Video");
const ChatSession = require("../models/ChatSession");
const Message = require("../models/Message");
const pythonBridge = require("../services/pythonBridge");
const socketService = require("../services/socketService");

/**
 * Process a YouTube video through the RAG pipeline.
 * POST /api/videos/process
 */
const processVideo = async (req, res, next) => {
  try {
    const { url, whisperModel, chunkWindow, chunkOverlap } = req.body;

    // Extract video ID from URL for dedup check
    const videoIdMatch = url.match(
      /(?:v=|\/videos\/|embed\/|youtu\.be\/|\/v\/|\/e\/|watch\?v=|&v=)([a-zA-Z0-9_-]{11})/
    );
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    // Check if already indexed
    if (videoId) {
      const existing = await Video.findOne({ videoId, status: "ready" });
      if (existing) {
        return res.json({
          success: true,
          message: "Video already indexed",
          data: existing,
        });
      }
    }

    // Emit pipeline start
    socketService.emitStep(1, "Downloading audio", "loading");

    // Create a placeholder record
    let videoRecord = null;
    if (videoId) {
      videoRecord = await Video.findOneAndUpdate(
        { videoId },
        { videoId, url, status: "processing" },
        { upsert: true, new: true }
      );
    }

    // Call Python service (this runs the full pipeline)
    // We emit steps optimistically since the Python service runs them sequentially
    socketService.emitStep(1, "Downloading audio", "done");
    socketService.emitStep(2, "Transcribing audio", "loading");

    const result = await pythonBridge.processVideo(url, {
      whisperModel,
      chunkWindow,
      chunkOverlap,
    });

    socketService.emitStep(2, "Transcribing audio", "done");
    socketService.emitStep(3, "Chunking transcript", "done");
    socketService.emitStep(4, "Embedding & indexing", "done");

    // Update video record in MongoDB
    videoRecord = await Video.findOneAndUpdate(
      { videoId: result.video_id },
      {
        videoId: result.video_id,
        title: result.title,
        url: result.url,
        duration: result.duration,
        language: result.language,
        thumbnail: result.thumbnail,
        totalChunks: result.chunks,
        status: "ready",
        processedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    // Emit pipeline done
    socketService.emitDone({
      videoId: result.video_id,
      title: result.title,
      chunks: result.chunks,
    });

    res.json({
      success: true,
      message: "Video processed successfully",
      data: videoRecord,
    });
  } catch (error) {
    socketService.emitError(error.message);

    // Mark video as failed if we have a record
    if (req.body.url) {
      const match = req.body.url.match(/([a-zA-Z0-9_-]{11})/);
      if (match) {
        await Video.findOneAndUpdate(
          { videoId: match[1] },
          { status: "failed" }
        );
      }
    }

    next(error);
  }
};

/**
 * Get all indexed videos.
 * GET /api/videos
 */
const getVideos = async (req, res, next) => {
  try {
    const videos = await Video.find({ status: "ready" })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: videos,
      count: videos.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single video by videoId.
 * GET /api/videos/:videoId
 */
const getVideo = async (req, res, next) => {
  try {
    const video = await Video.findOne({ videoId: req.params.videoId }).lean();

    if (!video) {
      return res.status(404).json({
        success: false,
        error: "Video not found",
      });
    }

    res.json({ success: true, data: video });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a video and its index.
 * DELETE /api/videos/:videoId
 */
const deleteVideo = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findOneAndDelete({ videoId });

    if (!video) {
      return res.status(404).json({
        success: false,
        error: "Video not found",
      });
    }

    // Clean up MongoDB chat history
    try {
      const sessions = await ChatSession.find({ videoId });
      const sessionIds = sessions.map((s) => s._id);
      await Message.deleteMany({ sessionId: { $in: sessionIds } });
      await ChatSession.deleteMany({ videoId });
    } catch (dbErr) {
      console.error("Failed to clean up MongoDB chat history for video:", dbErr.message);
    }

    // Clean up Python RAG service assets
    await pythonBridge.deleteVideo(videoId);

    res.json({
      success: true,
      message: "Video deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { processVideo, getVideos, getVideo, deleteVideo };
