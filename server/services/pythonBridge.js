/**
 * Python microservice bridge.
 * Handles all HTTP communication with the FastAPI RAG service.
 */

const axios = require("axios");

const PYTHON_URL = process.env.PYTHON_SERVICE_URL || "http://localhost:8000";

// Create an axios instance with defaults
const pythonClient = axios.create({
  baseURL: PYTHON_URL,
  timeout: 300000, // 5 minutes — transcription can be slow
  headers: { "Content-Type": "application/json" },
});

/**
 * Check if the Python service is healthy.
 */
const healthCheck = async () => {
  try {
    const res = await pythonClient.get("/health");
    return res.data;
  } catch (error) {
    throw new Error("Python RAG service is not available. Is it running on port 8000?");
  }
};

/**
 * Process a YouTube video through the RAG pipeline.
 * @param {string} url - YouTube URL
 * @param {object} options - Processing options
 * @returns {Promise<object>} Video metadata + chunk count
 */
const processVideo = async (url, options = {}) => {
  try {
    const res = await pythonClient.post("/process", {
      url,
      whisper_model: options.whisperModel || "base",
      chunk_window: options.chunkWindow || 60,
      chunk_overlap: options.chunkOverlap || 10,
    });
    return res.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || "Python service processing failed");
    }
    throw new Error("Could not connect to Python RAG service");
  }
};

/**
 * Ask a question about a video.
 * @param {string} videoId - YouTube video ID
 * @param {string} question - User's question
 * @param {number} topK - Number of chunks to retrieve
 * @returns {Promise<object>} Answer + sources
 */
const askQuestion = async (videoId, question, topK = 3) => {
  try {
    const res = await pythonClient.post("/ask", {
      videoId,
      question,
      topK,
    });
    return res.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || "Python service failed to answer");
    }
    throw new Error("Could not connect to Python RAG service");
  }
};

/**
 * List all indexed videos in ChromaDB.
 */
const getIndexedVideos = async () => {
  try {
    const res = await pythonClient.get("/videos");
    return res.data;
  } catch (error) {
    throw new Error("Could not fetch indexed videos from Python service");
  }
};

/**
 * Delete video assets in Python service.
 */
const deleteVideo = async (videoId) => {
  try {
    const res = await pythonClient.delete(`/process/${videoId}`);
    return res.data;
  } catch (error) {
    console.error(`Failed to delete video ${videoId} from Python service:`, error.message);
    // Don't throw to prevent blocking Express delete flow if Python service asset cleanup fails
    return { success: false, error: error.message };
  }
};

module.exports = { healthCheck, processVideo, askQuestion, getIndexedVideos, deleteVideo };
