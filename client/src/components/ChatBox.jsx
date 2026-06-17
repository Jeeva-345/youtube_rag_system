import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, MessageSquare, Trash2, Cpu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import useChat from '../hooks/useChat';
import MessageBubble from './MessageBubble';
import QuickQuestions from './QuickQuestions';

export default function ChatBox() {
  const { state } = useApp();
  const { sendMessage, clearChat } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages, state.isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || state.isLoading) return;
    sendMessage(input.trim());
    setInput('');
  };

  if (!state.currentVideo) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background/20 rounded-2xl border border-border/30 h-[500px]">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4 animate-bounce">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">No Video Selected</h3>
        <p className="text-sm text-muted max-w-sm">
          Paste a YouTube link above or select a video from the history to start chatting with the transcript.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col glass rounded-2xl overflow-hidden h-[600px]" id="chat-container">
      {/* Chat Header */}
      <div className="p-4 border-b border-border/40 bg-background/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-slate-100">
            Chat Room — {state.currentVideo.title.substring(0, 40)}...
          </h3>
        </div>
        <button
          onClick={clearChat}
          className="p-1.5 text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          title="Clear Chat History"
          id="clear-chat-btn"
        >
          <Trash2 className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {state.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center h-full max-w-md mx-auto space-y-6">
            <div className="w-12 h-12 rounded-xl bg-accent/15 flex items-center justify-center text-accent">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-1">
                Ask anything about the video!
              </h4>
              <p className="text-xs text-muted leading-relaxed">
                The AI has indexed this video's audio and will answer you using exact segments. Get started with some quick questions below:
              </p>
            </div>
            <QuickQuestions />
          </div>
        ) : (
          <>
            {state.messages.map((msg) => (
              <MessageBubble key={msg._id} message={msg} />
            ))}
            {state.isLoading && (
              <div className="flex justify-start animate-fade-in" id="chat-typing-indicator">
                <div className="max-w-[85%] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Cpu className="w-4 h-4 text-accent animate-spin" />
                  </div>
                  <div className="px-5 py-3.5 message-assistant text-slate-200 flex items-center gap-1">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border/40 bg-background/40">
        <div className="relative flex items-center">
          <input
            id="chat-message-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={state.isLoading}
            placeholder={state.isLoading ? 'Thinking...' : 'Ask a question about this video...'}
            className="w-full pl-4 pr-14 py-3.5 bg-background/80 border border-border rounded-xl text-slate-200 placeholder-muted/60 input-glow transition-all-smooth text-sm"
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={!input.trim() || state.isLoading}
            className="absolute right-2.5 p-2 bg-primary hover:bg-primary/80 disabled:bg-primary/20 text-white rounded-lg transition-all-smooth shadow-md hover:shadow-primary/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
