/**
 * Chat controller — business logic for chat sessions and messages.
 */

const ChatSession = require("../models/ChatSession");
const Message = require("../models/Message");

/**
 * Get all chat sessions for a video.
 * GET /api/chat/:videoId/sessions
 */
const getSessions = async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ videoId: req.params.videoId })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new chat session for a video.
 * POST /api/chat/:videoId/sessions
 */
const createSession = async (req, res, next) => {
  try {
    const session = await ChatSession.create({
      videoId: req.params.videoId,
      title: req.body.title || "New Chat Session",
    });

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a chat session with all its messages.
 * GET /api/chat/sessions/:sessionId
 */
const getSession = async (req, res, next) => {
  try {
    const session = await ChatSession.findById(req.params.sessionId)
      .populate("messages")
      .lean();

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Chat session not found",
      });
    }

    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a chat session and its messages.
 * DELETE /api/chat/sessions/:sessionId
 */
const deleteSession = async (req, res, next) => {
  try {
    const session = await ChatSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Chat session not found",
      });
    }

    // Delete all messages in this session
    await Message.deleteMany({ sessionId: session._id });

    // Delete the session
    await ChatSession.findByIdAndDelete(session._id);

    res.json({ success: true, message: "Session deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSessions, createSession, getSession, deleteSession };
