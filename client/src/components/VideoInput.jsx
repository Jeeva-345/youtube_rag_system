import { useState } from 'react';
import { Link2, Loader2, AlertCircle, Youtube } from 'lucide-react';
import { useApp } from '../context/AppContext';
import useVideoProcess from '../hooks/useVideoProcess';

export default function VideoInput() {
  const { state } = useApp();
  const { processVideo } = useVideoProcess();
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  const validateUrl = (value) => {
    if (!value.trim()) {
      setUrlError('');
      return false;
    }
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|v\/)|youtu\.be\/)[a-zA-Z0-9_-]{11}/;
    if (!youtubeRegex.test(value)) {
      setUrlError('Please enter a valid YouTube URL');
      return false;
    }
    setUrlError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateUrl(url)) return;

    try {
      await processVideo(url);
      setUrl('');
    } catch {
      // Error handled in hook
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full" id="video-input-form">
      <div className="glass rounded-2xl p-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <Youtube className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Process Video</h2>
            <p className="text-sm text-muted">Paste a YouTube URL to get started</p>
          </div>
        </div>

        {/* Input Row */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="youtube-url-input"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (urlError) validateUrl(e.target.value);
              }}
              onBlur={() => url && validateUrl(url)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full pl-11 pr-4 py-3 bg-background/80 border border-border rounded-xl text-slate-200 placeholder-muted/60 input-glow transition-all-smooth text-sm"
              disabled={state.isProcessing}
            />
          </div>

          <button
            id="process-video-btn"
            type="submit"
            disabled={state.isProcessing || !url.trim()}
            className="px-6 py-3 bg-primary hover:bg-primary/80 disabled:bg-primary/30 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all-smooth flex items-center gap-2 whitespace-nowrap text-sm"
          >
            {state.isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <span>Process Video</span>
              </>
            )}
          </button>
        </div>

        {/* Error */}
        {(urlError || state.error) && (
          <div className="mt-3 flex items-center gap-2 text-red-400 text-sm animate-slide-up">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{urlError || state.error}</span>
          </div>
        )}
      </div>
    </form>
  );
}
