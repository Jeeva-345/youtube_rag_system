import { useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useApp } from '../context/AppContext';
import useVideoProcess from '../hooks/useVideoProcess';
import { getSessions, getSession, deleteVideo } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Play, Trash2, Calendar, Clock, Hash, Globe, Menu, History as HistoryIcon, Sparkles } from 'lucide-react';

function formatDuration(seconds) {
  if (!seconds) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function History() {
  const { state, dispatch } = useApp();
  const { loadVideos } = useVideoProcess();
  const navigate = useNavigate();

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

      // Load sessions
      const sessionRes = await getSessions(video.videoId);
      const sessions = sessionRes.data.data;

      if (sessions && sessions.length > 0) {
        const latestSession = sessions[0];
        dispatch({ type: 'SET_CHAT_SESSION', payload: latestSession._id });
        const historyRes = await getSession(latestSession._id);
        dispatch({ type: 'SET_MESSAGES', payload: historyRes.data.data.messages || [] });
      } else {
        dispatch({ type: 'RESET_CHAT' });
      }

      navigate('/');
    } catch (err) {
      console.error('Failed to load video chat history:', err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load video chat history' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleDeleteVideo = async (videoId) => {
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

  return (
    <div className="flex h-screen overflow-hidden w-full" id="history-page">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-y-auto p-6 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            {!state.sidebarOpen && (
              <button
                onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
                className="p-2 bg-background/60 border border-border rounded-lg text-slate-300 hover:text-white transition-colors"
                id="mobile-sidebar-toggle"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <HistoryIcon className="w-5 h-5 text-primary" />
                Indexed Video History
              </h2>
              <p className="text-xs text-muted">Browse and manage previously analyzed YouTube recordings.</p>
            </div>
          </div>
        </div>

        {/* Videos Grid */}
        {state.videos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background/20 rounded-2xl border border-border/30 h-[400px]">
            <div className="w-16 h-16 rounded-2xl bg-border/20 flex items-center justify-center text-muted mb-4">
              <HistoryIcon className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">No videos indexed yet</h3>
            <p className="text-sm text-muted max-w-sm mb-6">
              You haven't processed any YouTube videos. Go back to the workspace to index your first video.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-primary hover:bg-primary/80 text-white rounded-xl transition-all-smooth font-medium text-sm"
              id="back-to-workspace-btn"
            >
              Go to Workspace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" id="history-videos-grid">
            {state.videos.map((vid, index) => (
              <div
                key={vid.videoId}
                className="glass rounded-2xl overflow-hidden hover:border-primary/30 transition-all-smooth group flex flex-col h-full animate-slide-up"
                style={{ animationDelay: `${index * 80}ms` }}
                id={`history-card-${vid.videoId}`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video w-full flex-shrink-0">
                  <img
                    src={vid.thumbnail || `https://img.youtube.com/vi/${vid.videoId}/mqdefault.jpg`}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-mono">
                    {formatDuration(vid.duration)}
                  </div>
                </div>

                {/* Info body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-100 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                      {vid.title}
                    </h3>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap gap-2 text-[11px] text-muted">
                      <span className="flex items-center gap-1 bg-background/60 px-2 py-1 rounded-md">
                        <Clock className="w-3 h-3" />
                        {formatDuration(vid.duration)}
                      </span>
                      <span className="flex items-center gap-1 bg-background/60 px-2 py-1 rounded-md">
                        <Hash className="w-3 h-3" />
                        {vid.totalChunks} chunks
                      </span>
                      <span className="flex items-center gap-1 bg-background/60 px-2 py-1 rounded-md">
                        <Globe className="w-3 h-3" />
                        {vid.language?.toUpperCase()}
                      </span>
                    </div>

                    {/* Processed At */}
                    <div className="flex items-center gap-1 text-[10px] text-muted/60">
                      <Calendar className="w-3.5 h-3.5" />
                      Indexed: {new Date(vid.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2.5 mt-5 pt-4 border-t border-border/40">
                    <button
                      onClick={() => handleSelectVideo(vid)}
                      className="flex-1 py-2 bg-primary hover:bg-primary/80 text-white rounded-xl transition-all-smooth font-medium text-xs flex items-center justify-center gap-1.5 shadow-md shadow-primary/10"
                      id={`select-history-video-${vid.videoId}`}
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Open Chat
                    </button>
                    <button
                      onClick={() => handleDeleteVideo(vid.videoId)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/25 border border-red-500/15 text-red-400 rounded-xl transition-all-smooth"
                      title="Delete Video"
                      id={`delete-history-video-${vid.videoId}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
