import { useLanguage } from '@/i18n/LanguageContext';
import { Settings, Download, Mail, Upload } from 'lucide-react';

export default function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      icon: <Settings className="w-8 h-8" />,
      title: t('step1Title'),
      desc: t('step1Desc'),
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: t('step2Title'),
      desc: t('step2Desc'),
    },
    {
      icon: <Mail className="w-8 h-8" />,
      title: t('step3Title'),
      desc: t('step3Desc'),
    },
    {
      icon: <Upload className="w-8 h-8" />,
      title: t('step4Title'),
      desc: t('step4Desc'),
    }
  ];

  return (
    <section id="how-it-works" className="w-full max-w-7xl mx-auto py-12 md:py-20 px-6 md:px-12 lg:px-[100px] relative z-10 scroll-mt-24">
      <div className="mb-10 md:mb-14 max-w-2xl text-left">
        <h2 className="text-fluid-h2 font-black text-zinc-900 mb-4 tracking-[-0.02em] leading-tight">{t('howItWorksTitle')}</h2>
        <p className="text-fluid-subtitle text-zinc-600 font-normal leading-relaxed">{t('howItWorksDesc')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {steps.map((step, idx) => {
          const isFinalStep = idx === steps.length - 1;
          return (
            <div
              key={idx}
              className={`group relative flex flex-row sm:flex-col items-start gap-4 sm:gap-0 p-5 sm:p-6 lg:p-7 rounded-2xl border transition-colors overflow-hidden ${
                isFinalStep
                  ? 'bg-zinc-900 border-emerald-500/40 ring-1 ring-emerald-500/15'
                  : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

              <div className="w-full flex sm:flex-row flex-col items-start sm:items-center justify-between gap-3 sm:mb-6 relative z-20 shrink-0 sm:w-full w-auto">
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl flex items-center justify-center border transition-colors [&>svg]:w-5 [&>svg]:h-5 sm:[&>svg]:w-6 sm:[&>svg]:h-6 ${
                    isFinalStep
                      ? 'bg-emerald-500/15 border-emerald-500/40 [&>svg]:text-emerald-400'
                      : 'bg-zinc-900 border-zinc-800 [&>svg]:text-emerald-400'
                  }`}
                  aria-hidden="true"
                >
                  {step.icon}
                </div>
                <span
                  className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold border ${
                    isFinalStep
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                  }`}
                >
                  0{idx + 1}
                </span>
              </div>
              
              <div className="relative z-20 flex-1">
                <span className="sm:hidden inline-block text-[11px] font-mono font-semibold text-emerald-400 mb-1">
                  0{idx + 1}
                </span>
                <h3 className="text-base md:text-lg font-bold mb-2 text-zinc-100 tracking-tight leading-snug">{step.title}</h3>
                <p className="font-normal text-zinc-400 leading-relaxed text-sm">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
