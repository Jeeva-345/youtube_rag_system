import { ExternalLink, Clock, Hash, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';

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

export default function VideoCard() {
  const { state } = useApp();
  const video = state.currentVideo;

  if (!video) return null;

  return (
    <div className="glass rounded-2xl overflow-hidden animate-slide-up" id="video-card">
      <div className="flex flex-col sm:flex-row">
        {/* Thumbnail */}
        <div className="relative sm:w-64 h-36 sm:h-auto flex-shrink-0">
          <img
            src={video.thumbnail || `https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg`}
            alt={video.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-md font-mono">
            {formatDuration(video.duration)}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 p-5">
          <h3 className="text-base font-semibold text-slate-100 mb-3 line-clamp-2 leading-snug">
            {video.title}
          </h3>

          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex items-center gap-1.5 text-xs text-muted bg-background/60 px-3 py-1.5 rounded-lg">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(video.duration)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted bg-background/60 px-3 py-1.5 rounded-lg">
              <Hash className="w-3.5 h-3.5" />
              {video.chunks} chunks
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted bg-background/60 px-3 py-1.5 rounded-lg">
              <Globe className="w-3.5 h-3.5" />
              {video.language?.toUpperCase()}
            </div>
          </div>

          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-accent hover:text-accent/80 transition-colors"
            id="video-youtube-link"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
