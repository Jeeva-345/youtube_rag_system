import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import useVideoProcess from '../hooks/useVideoProcess';
import { getSessions, getSession, deleteVideo } from '../services/api';
import {
  Settings,
  History,
  Trash2,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Youtube,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const { loadVideos } = useVideoProcess();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const handleSelectVideo = async (video) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      dispatch({
        type: 'SET_CURRENT_VIDEO',
        payload: {
          videoId: video.videoId,
          title: video.title,
          url: video.url,
          duration: video.duration,
          chunks: video.totalChunks,
          language: video.language,
          thumbnail: video.thumbnail,
        },
      });

      // Load sessions for this video
      const sessionRes = await getSessions(video.videoId);
      const sessions = sessionRes.data.data;

      if (sessions && sessions.length > 0) {
        // Load the latest session
        const latestSession = sessions[0];
        dispatch({ type: 'SET_CHAT_SESSION', payload: latestSession._id });
        const historyRes = await getSession(latestSession._id);
        dispatch({ type: 'SET_MESSAGES', payload: historyRes.data.data.messages || [] });
      } else {
        dispatch({ type: 'RESET_CHAT' });
      }
      
      // If we are not on home, redirect to home
      if (location.pathname !== '/') {
        navigate('/');
      }
    } catch (err) {
      console.error('Failed to load video chat history:', err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load video chat history' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleDeleteVideo = async (e, videoId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this video and all its chat history?')) {
      return;
    }

    try {
      await deleteVideo(videoId);
      if (state.currentVideo?.videoId === videoId) {
        dispatch({ type: 'SET_CURRENT_VIDEO', payload: null });
        dispatch({ type: 'RESET_CHAT' });
      }
      await loadVideos();
    } catch (err) {
      console.error('Failed to delete video:', err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to delete video' });
    }
  };

  const handleUpdateSetting = (key, value) => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { [key]: value },
    });
  };

  if (!state.sidebarOpen) {
    return (
      <button
        onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
        className="fixed left-4 top-4 z-50 p-2.5 bg-background/80 border border-border rounded-xl hover:bg-background transition-all-smooth shadow-lg text-slate-300"
        title="Open Sidebar"
        id="open-sidebar-btn"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    );
  }

  return (
    <aside
      className="w-80 h-screen border-r border-border/60 bg-background/50 flex flex-col flex-shrink-0 z-40 transition-all-smooth relative"
      id="app-sidebar"
    >
      {/* Brand Header */}
      <div className="p-6 border-b border-border/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100 leading-none">YouTube RAG</h1>
            <span className="text-[10px] text-accent font-semibold tracking-wider uppercase">MERN Pipeline</span>
          </div>
        </div>
        <button
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          className="p-1.5 hover:bg-border/30 rounded-lg text-muted hover:text-slate-200 transition-colors"
          title="Collapse Sidebar"
          id="close-sidebar-btn"
        >
          <ChevronLeft className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="px-4 pt-4 flex gap-2">
        <button
          onClick={() => navigate('/')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all-smooth flex items-center justify-center gap-1.5 ${
            location.pathname === '/'
              ? 'bg-primary/15 text-primary border border-primary/20'
              : 'text-muted hover:text-slate-200 hover:bg-border/20'
          }`}
          id="nav-home-btn"
        >
          <Youtube className="w-3.5 h-3.5" />
          Workspace
        </button>
        <button
          onClick={() => navigate('/history')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all-smooth flex items-center justify-center gap-1.5 ${
            location.pathname === '/history'
              ? 'bg-primary/15 text-primary border border-primary/20'
              : 'text-muted hover:text-slate-200 hover:bg-border/20'
          }`}
          id="nav-history-btn"
        >
          <History className="w-3.5 h-3.5" />
          History
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* Videos List */}
        <div>
          <h3 className="text-xs font-semibold text-muted/60 uppercase tracking-wider mb-3 px-2 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            Indexed Videos
          </h3>
          {state.videos.length === 0 ? (
            <div className="text-center py-6 px-4 bg-background/20 rounded-xl border border-border/30">
              <p className="text-xs text-muted/80">No videos indexed yet. Enter a link to start.</p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {state.videos.map((vid) => {
                const isActive = state.currentVideo?.videoId === vid.videoId;
                return (
                  <div
                    key={vid.videoId}
                    onClick={() => handleSelectVideo(vid)}
                    className={`group w-full flex items-center gap-3 p-2.5 rounded-xl text-left cursor-pointer transition-all-smooth border ${
                      isActive
                        ? 'bg-primary/10 border-primary/30 text-white'
                        : 'bg-background/20 border-border/30 text-slate-300 hover:bg-background/40 hover:border-border/60'
                    }`}
                    id={`sidebar-video-${vid.videoId}`}
                  >
                    <img
                      src={vid.thumbnail || `https://img.youtube.com/vi/${vid.videoId}/default.jpg`}
                      alt={vid.title}
                      className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate leading-tight group-hover:text-primary transition-colors">
                        {vid.title}
                      </p>
                      <span className="text-[10px] text-muted block mt-0.5 font-mono">
                        {vid.videoId}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteVideo(e, vid.videoId)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded-lg text-muted hover:text-red-400 transition-all-smooth"
                      title="Delete Video"
                      id={`delete-video-btn-${vid.videoId}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pipeline / RAG Settings */}
        <div>
          <h3 className="text-xs font-semibold text-muted/60 uppercase tracking-wider mb-3 px-2 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            RAG Parameters
          </h3>
          <div className="glass rounded-xl p-4 space-y-4">
            {/* LLM Backend */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-300 block">LLM Backend</label>
              <select
                value={state.settings.llmBackend}
                onChange={(e) => handleUpdateSetting('llmBackend', e.target.value)}
                className="w-full text-xs bg-background/80 border border-border rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary"
                id="setting-llm-backend"
              >
                <option value="groq">Groq (Llama3-70b)</option>
                <option value="openai">OpenAI (GPT-4o)</option>
                <option value="ollama">Ollama (Local)</option>
              </select>
            </div>

            {/* Whisper Model */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-300 block">Whisper Model</label>
              <select
                value={state.settings.whisperModel}
                onChange={(e) => handleUpdateSetting('whisperModel', e.target.value)}
                className="w-full text-xs bg-background/80 border border-border rounded-lg p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary"
                id="setting-whisper-model"
              >
                <option value="tiny">Tiny (Fastest)</option>
                <option value="base">Base (Recommended)</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
              </select>
            </div>

            {/* Context Chunks (Top-K) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-medium text-slate-300">
                <span>Retrieve Chunks (Top K)</span>
                <span className="font-mono text-primary">{state.settings.topK}</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={state.settings.topK}
                onChange={(e) => handleUpdateSetting('topK', parseInt(e.target.value))}
                className="w-full accent-primary bg-background/80 rounded-lg h-1"
                id="setting-top-k"
              />
            </div>

            {/* Chunk Window */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-medium text-slate-300">
                <span>Chunk Size (Seconds)</span>
                <span className="font-mono text-primary">{state.settings.chunkWindow}s</span>
              </div>
              <input
                type="range"
                min="30"
                max="180"
                step="10"
                value={state.settings.chunkWindow}
                onChange={(e) => handleUpdateSetting('chunkWindow', parseInt(e.target.value))}
                className="w-full accent-primary bg-background/80 rounded-lg h-1"
                id="setting-chunk-window"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-border/40 bg-background/20 text-center">
        <p className="text-[10px] text-muted/60">
          Connected to: <span className="font-mono text-success">Node.js Server</span>
        </p>
      </div>
    </aside>
  );
}
