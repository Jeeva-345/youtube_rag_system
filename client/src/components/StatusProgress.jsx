import { Download, Mic, Scissors, Database, Check, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const stepIcons = {
  1: Download,
  2: Mic,
  3: Scissors,
  4: Database,
};

const stepEmojis = ['📥', '🎙️', '✂️', '🔢'];

export default function StatusProgress() {
  const { state } = useApp();

  if (!state.isProcessing && state.pipelineSteps.every(s => s.status === 'pending')) {
    return null;
  }

  return (
    <div className="glass rounded-2xl p-6 animate-fade-in" id="pipeline-progress">
      <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
        Pipeline Progress
      </h3>

      <div className="space-y-3">
        {state.pipelineSteps.map((step, index) => {
          const Icon = stepIcons[step.step];
          const isDone = step.status === 'done';
          const isLoading = step.status === 'loading';
          const isError = step.status === 'error';
          const isPending = step.status === 'pending';

          return (
            <div
              key={step.step}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all-smooth ${
                isDone
                  ? 'bg-success/10 border border-success/20'
                  : isLoading
                  ? 'bg-primary/10 border border-primary/20 pulse-glow'
                  : isError
                  ? 'bg-red-500/10 border border-red-500/20'
                  : 'bg-background/40 border border-border/30'
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Status Icon */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isDone
                    ? 'bg-success/20'
                    : isLoading
                    ? 'bg-primary/20'
                    : isError
                    ? 'bg-red-500/20'
                    : 'bg-border/20'
                }`}
              >
                {isDone ? (
                  <Check className="w-4 h-4 text-success" />
                ) : isLoading ? (
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                ) : isError ? (
                  <AlertCircle className="w-4 h-4 text-red-400" />
                ) : (
                  <Icon className={`w-4 h-4 ${isPending ? 'text-muted/40' : 'text-muted'}`} />
                )}
              </div>

              {/* Label */}
              <div className="flex-1">
                <span
                  className={`text-sm font-medium ${
                    isDone
                      ? 'text-success'
                      : isLoading
                      ? 'text-primary'
                      : isError
                      ? 'text-red-400'
                      : 'text-muted/60'
                  }`}
                >
                  {stepEmojis[index]} {step.label}
                </span>
              </div>

              {/* Status Badge */}
              <span
                className={`text-xs px-2 py-1 rounded-full font-medium ${
                  isDone
                    ? 'bg-success/20 text-success'
                    : isLoading
                    ? 'bg-primary/20 text-primary'
                    : isError
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-border/20 text-muted/40'
                }`}
              >
                {isDone ? 'Done' : isLoading ? 'Running' : isError ? 'Failed' : 'Waiting'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
