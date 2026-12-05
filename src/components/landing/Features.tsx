"use client";

import { useLanguage } from '@/i18n/LanguageContext';
import { ShieldAlert, BarChart3, Zap, FileText, Filter, History, Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export default function Features() {
  const { t, language } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(scrollRef, { margin: "0px" });
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const features = [
    {
      icon: <ShieldAlert className="w-10 h-10" />,
      title: t('feat1Title'),
      desc: t('feat1Desc'),
    },
    {
      icon: <BarChart3 className="w-10 h-10" />,
      title: t('feat2Title'),
      desc: t('feat2Desc'),
    },
    {
      icon: <Zap className="w-10 h-10" />,
      title: t('feat3Title'),
      desc: t('feat3Desc'),
    },
    {
      icon: <FileText className="w-10 h-10" />,
      title: t('feat4Title'),
      desc: t('feat4Desc'),
    },
    {
      icon: <Filter className="w-10 h-10" />,
      title: t('feat5Title'),
      desc: t('feat5Desc'),
    },
    {
      icon: <History className="w-10 h-10" />,
      title: t('feat6Title'),
      desc: t('feat6Desc'),
    }
  ];

  const duplicatedFeatures = [...features, ...features];

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || prefersReducedMotion) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    
    // Pixels to move per millisecond (adjust speed here)
    const speed = 0.05;

    const scroll = (time: number) => {
      const deltaTime = time - lastTime;
      lastTime = time;

      if (!isPaused && !userPaused && !isDragging && isInView) {
        container.scrollLeft += speed * deltaTime;
        
        // The exact half of the scrollable width since we duplicated the array exactly once
        const halfWidth = container.scrollWidth / 2;
        
        // Snap back to create infinite illusion
        if (container.scrollLeft >= halfWidth) {
          container.scrollLeft -= halfWidth;
        } else if (container.scrollLeft <= 0) {
          container.scrollLeft += halfWidth;
        }
      }
      
      animationFrameId = requestAnimationFrame(scroll);
    };

    animationFrameId = requestAnimationFrame(scroll);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, userPaused, isDragging, isInView, prefersReducedMotion]);

  return (
    <section id="features" className="w-full max-w-7xl mx-auto py-8 md:py-20 px-6 md:px-12 lg:px-[100px] relative z-10 scroll-mt-24">
      <div className="mb-8 md:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left">
        <div>
          <h2 className="text-fluid-h2 font-black text-zinc-900 mb-6 tracking-tight leading-tight">{t('featuresTitle')}</h2>
          <p className="text-fluid-subtitle text-zinc-600 font-light leading-relaxed">{t('featuresDesc')}</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-end shrink-0">
          <button
            type="button"
            aria-label={language === 'en' ? 'Scroll features left' : 'Geser fitur ke kiri'}
            onClick={() => scrollRef.current?.scrollBy({ left: -340, behavior: 'smooth' })}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={language === 'en' ? 'Scroll features right' : 'Geser fitur ke kanan'}
            onClick={() => scrollRef.current?.scrollBy({ left: 340, behavior: 'smooth' })}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          {!prefersReducedMotion && (
            <button
              type="button"
              aria-pressed={userPaused}
              onClick={() => setUserPaused((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {userPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  {language === 'en' ? 'Resume Scroll' : 'Lanjutkan Gulir'}
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  {language === 'en' ? 'Pause Scroll' : 'Jeda Gulir'}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Marquee Container with fade edges */}
      <div 
        className="relative -mx-6 px-6 md:-mx-12 md:px-12 lg:-mx-[100px] lg:px-[100px] [mask-image:linear-gradient(to_right,transparent,black_2%,black_98%,transparent)] md:[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div 
          ref={scrollRef}
          tabIndex={0}
          aria-label={String(t('featuresTitle'))}
          className={`flex flex-row overflow-x-auto gap-6 py-4 [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-2xl ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          onMouseDown={(e) => {
            setIsDragging(true);
            if (!scrollRef.current) return;
            setStartX(e.pageX - scrollRef.current.offsetLeft);
            setScrollLeft(scrollRef.current.scrollLeft);
          }}
          onMouseLeave={() => setIsDragging(false)}
          onMouseUp={() => setIsDragging(false)}
          onMouseMove={(e) => {
            if (!isDragging || !scrollRef.current) return;
            e.preventDefault();
            const x = e.pageX - scrollRef.current.offsetLeft;
            const walk = (x - startX) * 2; // Scroll speed multiplier
            scrollRef.current.scrollLeft = scrollLeft - walk;
          }}
        >
          {duplicatedFeatures.map((feat, idx) => {
            const isDuplicate = idx >= features.length;
            const featureNum = (idx % features.length) + 1;
            return (
              <div 
                key={idx} 
                aria-hidden={isDuplicate ? true : undefined}
                className="w-[280px] sm:w-[320px] md:w-[360px] group relative flex flex-col items-start p-6 md:p-7 rounded-2xl bg-zinc-950 border border-zinc-800 transition-colors overflow-hidden hover:border-emerald-500/40 text-left shrink-0 select-none"
              >
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                  
                <div className="w-full flex items-center justify-between mb-6 relative z-10 pointer-events-none">
                  <div className="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 [&>svg]:w-6 [&>svg]:h-6 [&>svg]:text-emerald-400" aria-hidden="true">
                    {feat.icon}
                  </div>
                  <span className="text-xs font-mono text-zinc-500">0{featureNum}</span>
                </div>
                
                <div className="relative z-10 flex-1 flex flex-col pointer-events-none">
                  {isDuplicate ? (
                    <p className="text-base md:text-lg font-bold mb-2 text-zinc-100 tracking-tight">{feat.title}</p>
                  ) : (
                    <h3 className="text-base md:text-lg font-bold mb-2 text-zinc-100 tracking-tight">{feat.title}</h3>
                  )}
                  <p className="font-normal text-zinc-400 text-xs md:text-sm leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
