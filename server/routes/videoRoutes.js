const express = require("express");
const router = express.Router();
const { validateYouTubeUrl } = require("../middleware/validateRequest");
const {
  processVideo,
  getVideos,
  getVideo,
  deleteVideo,
} = require("../controllers/videoController");

// GET /api/videos — list all indexed videos
router.get("/", getVideos);

// GET /api/videos/:videoId — get single video info
router.get("/:videoId", getVideo);

// POST /api/videos/process — trigger pipeline for YouTube URL
router.post("/process", validateYouTubeUrl, processVideo);

// DELETE /api/videos/:videoId — remove video from index
router.delete("/:videoId", deleteVideo);

module.exports = router;
