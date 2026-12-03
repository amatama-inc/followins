import { useEffect, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { HistoryRecord } from '@/utils/storage';
import { Clock, Users, UserMinus, Heart, RotateCcw } from 'lucide-react';

interface HistoryWidgetProps {
  onRestore?: () => void;
}

export default function HistoryWidget({ onRestore }: HistoryWidgetProps) {
  const { t, language } = useLanguage();
  const [history, setHistory] = useState<HistoryRecord | null>(null);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('followins_history');
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryRecord[];
        if (parsed && parsed.length > 0) {
          // Get the most recent one
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setHistory(parsed[parsed.length - 1]);
        }
      }
      if (
        localStorage.getItem('followins_latest_session') ||
        localStorage.getItem('followins_last_active_username')
      ) {
        setHasSession(true);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  if (!history) return null;

  const date = new Date(history.timestamp).toLocaleDateString(
    language === 'id' ? 'id-ID' : 'en-US', 
    { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(num);
  };

  return (
    <div className="group relative w-full max-w-3xl mx-auto mb-12 md:mb-16 rounded-2xl bg-zinc-950 border border-zinc-800 p-5 md:p-6 transition-all overflow-hidden hover:border-emerald-500/40 ring-1 ring-white/5">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-zinc-800 pb-4 relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 group-hover:border-emerald-500/40 transition-all [&>svg]:w-4 [&>svg]:h-4 [&>svg]:text-emerald-400" aria-hidden="true">
            <Clock />
          </div>
          <h3 className="text-base md:text-lg font-bold text-zinc-100 tracking-tight">
            <span className="text-emerald-400 select-none mr-2 font-mono">~ $</span>{t('historyTitle')}
          </h3>
        </div>
        <div className="self-start sm:self-auto">
          <span className="text-xs font-mono bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/20 inline-block">
            [{date}]
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-3 divide-x divide-zinc-800/70 bg-zinc-900/70 border border-zinc-800/80 rounded-xl relative z-20 overflow-hidden">
        
        <div className="p-2.5 sm:p-4 md:p-5 flex flex-col items-center sm:items-start hover:bg-zinc-900 transition-colors group/metric">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <div className="p-1 sm:p-1.5 bg-rose-500/10 rounded-md border border-rose-500/20 shrink-0" aria-hidden="true">
              <UserMinus className="w-3 h-3 sm:w-4 sm:h-4 text-rose-400" />
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium tracking-wide text-center sm:text-left leading-tight">{t('cohortUnfollowers')}</span>
          </div>
          <span className="text-xl sm:text-2xl md:text-3xl font-black text-zinc-100 font-mono tracking-tight mt-1 leading-tight">{formatNumber(history.unfollowers)}</span>
        </div>

        <div className="p-2.5 sm:p-4 md:p-5 flex flex-col items-center sm:items-start hover:bg-zinc-900 transition-colors group/metric">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <div className="p-1 sm:p-1.5 bg-emerald-500/10 rounded-md border border-emerald-500/20 shrink-0" aria-hidden="true">
              <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400" />
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium tracking-wide text-center sm:text-left leading-tight">{t('cohortFans')}</span>
          </div>
          <span className="text-xl sm:text-2xl md:text-3xl font-black text-zinc-100 font-mono tracking-tight mt-1 leading-tight">{formatNumber(history.fans)}</span>
        </div>

        <div className="p-2.5 sm:p-4 md:p-5 flex flex-col items-center sm:items-start hover:bg-zinc-900 transition-colors group/metric">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <div className="p-1 sm:p-1.5 bg-indigo-500/10 rounded-md border border-indigo-500/20 shrink-0" aria-hidden="true">
              <Users className="w-3 h-3 sm:w-4 sm:h-4 text-indigo-400" />
            </div>
            <span className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium tracking-wide text-center sm:text-left leading-tight">{t('cohortMutuals')}</span>
          </div>
          <span className="text-xl sm:text-2xl md:text-3xl font-black text-zinc-100 font-mono tracking-tight mt-1 leading-tight">{formatNumber(history.mutuals)}</span>
        </div>
      </div>

      {onRestore && hasSession && (
        <div className="mt-5 pt-4 border-t border-zinc-800/70 flex justify-center sm:justify-start relative z-20">
          <button 
            type="button"
            onClick={onRestore}
            className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-zinc-800 hover:border-emerald-500/40 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 w-full sm:w-auto justify-center group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <RotateCcw className="w-4 h-4 group-hover/btn:-rotate-180 transition-transform duration-500" aria-hidden="true" />
            {language === 'en' ? 'Open Last Analysis' : 'Buka Riwayat Terakhir'}
          </button>
        </div>
      )}
    </div>
  );
}
