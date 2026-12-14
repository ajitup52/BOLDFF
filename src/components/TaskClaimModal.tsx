import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, X } from 'lucide-react';
import { ClaimableTask } from '../types';
import { GoldCoinIcon } from './CoinGraphics';

interface TaskClaimModalProps {
  task: ClaimableTask | null;
  isCompleted: boolean;
  onClose: () => void;
  onClaim: (task: ClaimableTask) => Promise<void>;
}

export function TaskClaimModal({
  task,
  isCompleted,
  onClose,
  onClaim,
}: TaskClaimModalProps) {
  const [linkOpened, setLinkOpened] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setLinkOpened(false);
    setClaiming(false);
    setErrorMsg(null);
  }, [task?.id]);

  if (!task) return null;

  const handleConfirmClaim = async () => {
    if (isCompleted || claiming) return;
    setClaiming(true);
    setErrorMsg(null);
    try {
      await onClaim(task);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to claim coins right now.',
      );
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-safe shadow-2xl border border-purple-100 animate-in fade-in slide-in-from-bottom-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${
                task.accentBg || 'from-violet-600 to-purple-700'
              } text-2xl flex items-center justify-center shrink-0 shadow-md`}
            >
              <span role="img" aria-hidden="true">
                {task.icon}
              </span>
            </div>
            <div className="min-w-0">
              <h2
                id="task-modal-title"
                className="text-lg font-extrabold text-slate-900 leading-tight truncate"
              >
                {task.subtitle || task.title}
              </h2>
              <div className="mt-1 inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums">
                <GoldCoinIcon className="w-4 h-4" />
                +{task.points.toLocaleString()} Coins
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          {task.description}
        </p>

        {task.steps && task.steps.length > 0 && (
          <ol className="space-y-2 mb-5 bg-purple-50/70 rounded-2xl p-3.5 border border-purple-100">
            {task.steps.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-2.5 text-xs font-medium text-slate-700"
              >
                <span className="w-5 h-5 rounded-full bg-purple-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {isCompleted ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 py-3.5 px-4 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Reward Already Claimed
          </div>
        ) : (
          <div className="space-y-2.5">
            <a
              href={task.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setLinkOpened(true)}
              className="w-full min-h-[48px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-slate-900/15 active:scale-[0.98] transition-all"
            >
              <span>Step 1: Open Task Link</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              disabled={!linkOpened || claiming}
              onClick={handleConfirmClaim}
              className={`w-full min-h-[48px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                linkOpened
                  ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-600/25 hover:brightness-105'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {claiming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Crediting Coins...</span>
                </>
              ) : (
                <>
                  <GoldCoinIcon className="w-5 h-5" />
                  <span>
                    {linkOpened
                      ? `Step 2: Claim +${task.points.toLocaleString()} Coins`
                      : 'Open Link First to Unlock Claim'}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
