import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 300000, // 5 min for long transcription tasks
});

// ── Video Endpoints ─────────────────────────────────────
export const processVideo = (url, settings = {}) =>
  api.post('/videos/process', {
    url,
    whisperModel: settings.whisperModel,
    chunkWindow: settings.chunkWindow,
    chunkOverlap: settings.chunkOverlap,
  });

export const getVideos = () =>
  api.get('/videos');

export const getVideo = (videoId) =>
  api.get(`/videos/${videoId}`);

export const deleteVideo = (videoId) =>
  api.delete(`/videos/${videoId}`);

// ── RAG Endpoints ───────────────────────────────────────
export const askQuestion = (videoId, question, topK = 3, sessionId = null) =>
  api.post('/rag/ask', { videoId, question, topK, sessionId });

// ── Chat Endpoints ──────────────────────────────────────
export const createSession = (videoId, title) =>
  api.post(`/chat/${videoId}/sessions`, { title });

export const getSessions = (videoId) =>
  api.get(`/chat/${videoId}/sessions`);

export const getSession = (sessionId) =>
  api.get(`/chat/sessions/${sessionId}`);

export const deleteSession = (sessionId) =>
  api.delete(`/chat/sessions/${sessionId}`);

export default api;
