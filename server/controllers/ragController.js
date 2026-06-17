/**
 * RAG controller — handles question answering via Python microservice.
 * Persists user questions and AI answers to MongoDB.
 */

const ChatSession = require("../models/ChatSession");
const Message = require("../models/Message");
const pythonBridge = require("../services/pythonBridge");

/**
 * Ask a question about a video.
 * POST /api/rag/ask
 * Body: { videoId, question, topK, sessionId }
 */
const askQuestion = async (req, res, next) => {
  try {
    const { videoId, question, topK = 3, sessionId } = req.body;

    // Get or create a chat session
    let session;
    if (sessionId) {
      session = await ChatSession.findById(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: "Chat session not found",
        });
      }
    } else {
      // Auto-create a session with the first question as title
      const title = question.length > 50
        ? question.substring(0, 50) + "..."
        : question;

      session = await ChatSession.create({
        videoId,
        title,
      });
    }

    // Save user message
    const userMessage = await Message.create({
      sessionId: session._id,
      role: "user",
      content: question,
      sources: [],
    });
    session.messages.push(userMessage._id);

    // Call Python RAG service
    const result = await pythonBridge.askQuestion(videoId, question, topK);

    // Save assistant message
    const assistantMessage = await Message.create({
      sessionId: session._id,
      role: "assistant",
      content: result.answer,
      sources: result.sources || [],
    });
    session.messages.push(assistantMessage._id);
    await session.save();

    res.json({
      success: true,
      data: {
        sessionId: session._id,
        answer: result.answer,
        sources: result.sources || [],
        userMessage,
        assistantMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { askQuestion };
