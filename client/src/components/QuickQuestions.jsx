import useChat from '../hooks/useChat';
import { useApp } from '../context/AppContext';
import { Sparkles, Key, ListCollapse } from 'lucide-react';

const QUESTIONS = [
  {
    label: 'Summarize video',
    query: 'Can you provide a comprehensive summary of this video detailing all major topics discussed?',
    icon: Sparkles,
  },
  {
    label: 'Key Takeaways',
    query: 'What are the main key takeaways and lessons from this video?',
    icon: Key,
  },
  {
    label: 'Main topics & chapters',
    query: 'Please list the main topics or chapters discussed in this video with their approximate timestamps if possible.',
    icon: ListCollapse,
  },
];

export default function QuickQuestions() {
  const { sendMessage } = useChat();
  const { state } = useApp();

  const handleQuestionClick = (query) => {
    if (state.isLoading) return;
    sendMessage(query);
  };

  return (
    <div className="flex flex-wrap gap-2 justify-center w-full" id="quick-questions">
      {QUESTIONS.map((q, index) => {
        const Icon = q.icon;
        return (
          <button
            key={index}
            onClick={() => handleQuestionClick(q.query)}
            disabled={state.isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-background/60 border border-border/40 hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-medium text-slate-300 hover:text-primary rounded-xl transition-all-smooth"
            id={`quick-question-btn-${index}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{q.label}</span>
          </button>
        );
      })}
    </div>
  );
}
