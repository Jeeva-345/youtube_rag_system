const express = require("express");
const router = express.Router();
const { validateRequest } = require("../middleware/validateRequest");
const { askQuestion } = require("../controllers/ragController");

// POST /api/rag/ask — ask a question about a video
router.post("/ask", validateRequest(["videoId", "question"]), askQuestion);

module.exports = router;
