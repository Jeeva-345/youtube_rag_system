import { ExternalLink } from 'lucide-react';

export default function SourceCard({ source, index }) {
  return (
    <div
      className="bg-background/60 border border-border/40 rounded-xl p-4 hover:border-primary/30 transition-all-smooth animate-slide-up"
      style={{ animationDelay: `${index * 80}ms` }}
      id={`source-card-${index}`}
    >
      <div className="flex items-center justify-between mb-2">
        {/* Timestamp badge */}
        <span className="inline-flex items-center gap-1 text-xs font-mono font-medium bg-primary/20 text-primary px-2.5 py-1 rounded-full">
          ⏱ {source.timestamp}
        </span>

        {/* Score badge */}
        <span className="text-xs font-mono bg-accent/15 text-accent px-2.5 py-1 rounded-full">
          {(source.score * 100).toFixed(0)}% match
        </span>
      </div>

      {/* Text preview */}
      <p className="text-sm text-muted leading-relaxed mb-3 line-clamp-3">
        "{source.text_preview}"
      </p>

      {/* YouTube deep link */}
      <a
        href={source.youtube_link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 transition-colors font-medium"
      >
        <ExternalLink className="w-3 h-3" />
        Jump to this moment →
      </a>
    </div>
  );
}
