const express = require("express");
const router = express.Router();
const {
  getSessions,
  createSession,
  getSession,
  deleteSession,
} = require("../controllers/chatController");

// GET /api/chat/:videoId/sessions — list chat sessions for a video
router.get("/:videoId/sessions", getSessions);

// POST /api/chat/:videoId/sessions — create new chat session
router.post("/:videoId/sessions", createSession);

// GET /api/chat/sessions/:sessionId — get session with messages
router.get("/sessions/:sessionId", getSession);

// DELETE /api/chat/sessions/:sessionId — delete session
router.delete("/sessions/:sessionId", deleteSession);

module.exports = router;
