import Sidebar from '../components/Sidebar';
import VideoInput from '../components/VideoInput';
import StatusProgress from '../components/StatusProgress';
import VideoCard from '../components/VideoCard';
import ChatBox from '../components/ChatBox';
import { useApp } from '../context/AppContext';
import { Menu, Youtube, Info, ShieldAlert } from 'lucide-react';

export default function Home() {
  const { state, dispatch } = useApp();

  return (
    <div className="flex h-screen overflow-hidden w-full" id="home-page">
      {/* Sidebar Panel */}
      <Sidebar />

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col overflow-y-auto relative p-6 md:p-8 space-y-6">
        {/* Mobile Header / Sidebar toggle */}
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
                <Youtube className="w-6 h-6 text-red-500" />
                Video Q&A Workspace
              </h2>
              <p className="text-xs text-muted">Transcribe, index, and query video transcripts in real-time.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
              <Info className="w-3 h-3" />
              CPU Mode
            </span>
          </div>
        </div>

        {/* Global Error Banner */}
        {state.error && (
          <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/25 rounded-xl text-red-400 text-sm animate-shake" id="global-error-banner">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold">Execution Error</p>
              <p className="text-xs opacity-90">{state.error}</p>
            </div>
            <button
              onClick={() => dispatch({ type: 'CLEAR_ERROR' })}
              className="text-xs underline hover:text-red-300"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Workspace Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Process & Progress */}
          <div className="lg:col-span-5 space-y-6">
            <VideoInput />
            <StatusProgress />
            <VideoCard />
          </div>

          {/* Right Column: Interactive Chat */}
          <div className="lg:col-span-7">
            <ChatBox />
          </div>
        </div>
      </main>
    </div>
  );
}
