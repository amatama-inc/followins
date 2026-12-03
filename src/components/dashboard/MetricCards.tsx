import { Users, UserMinus, Heart } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

interface MetricCardsProps {
  unfollowers: number;
  fans: number;
  mutuals: number;
  accountMode?: 'public' | 'private';
}

export default function MetricCards({ unfollowers, fans, mutuals, accountMode = 'public' }: MetricCardsProps) {
  const { t, formatCompactNumber, language } = useLanguage();
  return (
    <div className="grid grid-cols-3 divide-x divide-zinc-200 bg-white border border-zinc-200 rounded-2xl relative z-10 overflow-hidden w-full">
      
      <div className="p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col items-center justify-center text-center hover:bg-zinc-50 transition-colors group/metric">
        <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-rose-50 dark:bg-rose-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4 border border-rose-200/70 dark:border-rose-500/20 group-hover/metric:scale-105 transition-transform shrink-0">
          <UserMinus className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-rose-500" aria-hidden="true" />
        </div>
        <h3 className="text-zinc-500 font-bold uppercase tracking-widest text-[10px] sm:text-xs md:text-sm mb-1 sm:mb-2">{t('cohortUnfollowers') || 'Unfollowers'}</h3>
        <p className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-mono text-zinc-900 tracking-tighter leading-tight">{formatCompactNumber(unfollowers)}</p>
      </div>

      <div className="p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col items-center justify-center text-center hover:bg-zinc-50 transition-colors group/metric">
        <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4 border border-emerald-200/70 dark:border-emerald-500/20 group-hover/metric:scale-105 transition-transform shrink-0">
          <Heart className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        </div>
        <h3 className="text-zinc-500 font-bold uppercase tracking-widest text-[10px] sm:text-xs md:text-sm mb-1 sm:mb-2">
          {accountMode === 'private' ? (language === 'en' ? 'Lurkers' : 'Penyusup') : (t('cohortFans') || 'Fans')}
        </h3>
        <p className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-mono text-zinc-900 tracking-tighter leading-tight">{formatCompactNumber(fans)}</p>
      </div>

      <div className="p-4 sm:p-6 md:p-8 lg:p-10 flex flex-col items-center justify-center text-center hover:bg-zinc-50 transition-colors group/metric">
        <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center mb-3 sm:mb-4 border border-indigo-200/70 dark:border-indigo-500/20 group-hover/metric:scale-105 transition-transform shrink-0">
          <Users className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />
        </div>
        <h3 className="text-zinc-500 font-bold uppercase tracking-widest text-[10px] sm:text-xs md:text-sm mb-1 sm:mb-2">{t('cohortMutuals') || 'Mutuals'}</h3>
        <p className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-mono text-zinc-900 tracking-tighter leading-tight">{formatCompactNumber(mutuals)}</p>
      </div>
      
    </div>
  );
}
