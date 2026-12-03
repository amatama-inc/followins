import { useLanguage } from '@/i18n/LanguageContext';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FAQ() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string>('general');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const categories = [
    { id: 'general', label: t('faqCatGeneral') },
    { id: 'usage', label: t('faqCatUsage') },
    { id: 'security', label: t('faqCatSecurity') }
  ];

  const faqs = {
    general: [
      { q: t('q1'), a: t('a1') },
      { q: t('q8'), a: t('a8') },
      { q: t('q5'), a: t('a5') }
    ],
    usage: [
      { q: t('q2'), a: t('a2') },
      { q: t('q3'), a: t('a3') },
      { q: t('q7'), a: t('a7') }
    ],
    security: [
      { q: t('q6'), a: t('a6') },
      { q: t('q9'), a: t('a9') },
      { q: t('q4'), a: t('a4') }
    ]
  };

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setOpenIdx(0);
  };

  const currentFaqs = faqs[activeCategory as keyof typeof faqs];

  return (
    <section id="faq" className="w-full max-w-7xl mx-auto py-16 md:py-24 px-6 md:px-12 lg:px-[100px] relative z-10 scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-28 text-left">
          <h2 className="text-fluid-h2 font-black text-zinc-900 mb-4 tracking-[-0.02em] leading-tight">{t('faqTitle')}</h2>
          <p className="text-fluid-subtitle text-zinc-600 font-normal leading-relaxed mb-6">{t('faqDesc')}</p>

          <div className="flex flex-wrap gap-2 text-left" role="tablist" aria-label={String(t('faqTitle'))}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950 ${
                  activeCategory === cat.id 
                    ? 'bg-emerald-500 text-zinc-950 border border-emerald-400' 
                    : 'bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200 hover:text-zinc-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {currentFaqs.map((faq, idx) => {
            const panelId = `faq-panel-${activeCategory}-${idx}`;
            const isOpen = openIdx === idx;
            return (
              <div 
                key={`${activeCategory}-${idx}`} 
                className={`rounded-2xl border transition-colors duration-200 overflow-hidden relative ${isOpen ? 'bg-zinc-950 border-emerald-500/50' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'}`}
              >
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                
                <h3 className="m-0 relative z-10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full p-5 md:p-6 flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 rounded-2xl"
                  >
                    <span className={`font-bold text-base md:text-lg tracking-tight pr-6 leading-snug ${isOpen ? 'text-emerald-400' : 'text-zinc-100'}`}>
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-emerald-400' : 'text-zinc-400'}`} aria-hidden="true" />
                  </button>
                </h3>
                
                <div 
                  id={panelId}
                  hidden={!isOpen}
                  className="px-5 md:px-6 pb-6 relative z-10"
                >
                  <p className="text-zinc-400 font-normal text-sm md:text-base leading-relaxed">{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
