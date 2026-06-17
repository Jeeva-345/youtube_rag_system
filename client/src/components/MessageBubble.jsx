import { useState } from 'react';
import { ChevronDown, ChevronUp, Pin, User, Bot } from 'lucide-react';
import SourceCard from './SourceCard';

export default function MessageBubble({ message }) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === 'user';
  const hasSources = message.sources && message.sources.length > 0;

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}
      id={`message-${message._id}`}
    >
      <div className={`max-w-[85%] ${isUser ? 'order-2' : 'order-1'}`}>
        {/* Avatar + Bubble */}
        <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
          {/* Avatar */}
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 ${
              isUser ? 'bg-primary/20' : 'bg-accent/20'
            }`}
          >
            {isUser ? (
              <User className="w-4 h-4 text-primary" />
            ) : (
              <Bot className="w-4 h-4 text-accent" />
            )}
          </div>

          {/* Message Content */}
          <div>
            <div
              className={`px-5 py-3.5 ${
                isUser
                  ? 'message-user text-white'
                  : 'message-assistant text-slate-200'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            </div>

            {/* Sources Toggle */}
            {!isUser && hasSources && (
              <button
                onClick={() => setShowSources(!showSources)}
                className="mt-2 flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors ml-1"
                id={`toggle-sources-${message._id}`}
              >
                <Pin className="w-3 h-3" />
                <span>{message.sources.length} Source{message.sources.length > 1 ? 's' : ''}</span>
                {showSources ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}

            {/* Sources List */}
            {showSources && hasSources && (
              <div className="mt-3 space-y-2 ml-1">
                {message.sources.map((source, i) => (
                  <SourceCard key={i} source={source} index={i} />
                ))}
              </div>
            )}

            {/* Timestamp */}
            <p className="text-[10px] text-muted/50 mt-1.5 ml-1">
              {new Date(message.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
