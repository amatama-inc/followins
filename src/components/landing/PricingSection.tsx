"use client";

import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { ShieldCheck, Check, Zap, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

const FeatureItem = ({ icon: Icon, text, isFaded, iconColor, textStyle }: { icon?: React.ComponentType<{ className?: string }>, text: string, isFaded?: boolean, iconColor?: string, textStyle?: string }) => (
  <li className="flex items-start gap-3">
    {Icon ? (
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor || 'text-emerald-500'}`} />
    ) : (
      <span className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500"></span>
      </span>
    )}
    <span className={`text-sm ${textStyle || (isFaded ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-700')}`}>{text}</span>
  </li>
);

export default function PricingSection() {
  const { language } = useLanguage();
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isInteracting, setIsInteracting] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const checkMobile = () => window.innerWidth < 768;
    let interval: NodeJS.Timeout;
    
    if (!isInteracting) {
      interval = setInterval(() => {
        if (!carouselRef.current || !checkMobile()) return;
        
        const el = carouselRef.current;
        const maxScroll = el.scrollWidth - el.clientWidth;
        
        if (el.scrollLeft >= maxScroll - 10) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          el.scrollBy({ left: window.innerWidth * 0.85, behavior: 'smooth' });
        }
      }, 3500);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isInteracting, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
    };
  }, []);

  const handleUploadClick = () => {
    const el = document.getElementById('upload-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-[100px] py-16 md:py-24 scroll-mt-24" id="pricing">
      <div className="text-left max-w-2xl mb-12 md:mb-14">
        <h2 className="text-fluid-h2 font-black text-zinc-900 mb-4 tracking-[-0.02em] leading-tight">
          {language === 'en' ? 'Simple Plans, Full Access' : 'Pilih Paket Sesuai Kebutuhan'}
        </h2>
        <p className="text-fluid-subtitle text-zinc-600 font-normal leading-relaxed">
          {language === 'en' 
            ? 'Start free with core analytics, or reveal every hidden account with a one-time personal or creator license.' 
            : 'Mulai gratis untuk analisis inti, atau buka seluruh akun tersembunyi dengan lisensi personal maupun kreator.'}
        </p>
      </div>

      <div 
        ref={carouselRef}
        className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 mx-auto overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-6 md:pb-0 items-stretch"
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => setIsInteracting(false)}
        onTouchStart={() => {
          if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
          setIsInteracting(true);
        }}
        onTouchEnd={() => {
          if (touchResumeTimerRef.current) clearTimeout(touchResumeTimerRef.current);
          touchResumeTimerRef.current = setTimeout(() => setIsInteracting(false), 3000);
        }}
        onScroll={() => {
          setIsInteracting(true);
          const el = carouselRef.current;
          if (el && el.clientWidth > 0) {
            const idx = Math.round(el.scrollLeft / (el.clientWidth * 0.82));
            setActiveSlide(Math.min(2, Math.max(0, idx)));
          }
        }}
      >
        
        {/* Free Plan */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="w-[85vw] max-w-[85vw] md:w-auto md:max-w-none snap-center shrink-0 bg-white rounded-3xl border border-zinc-200 p-6 lg:p-5 xl:p-8 shadow-sm flex flex-col relative transition-all hover:shadow-md h-full"
        >
          <div className="mb-6">
            <h3 className="text-xl lg:text-lg xl:text-2xl font-bold text-zinc-900 mb-2">Basic (Free)</h3>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-3xl lg:text-2xl xl:text-4xl font-black text-zinc-900 whitespace-nowrap">Rp 0</span>
              <span className="text-sm lg:text-xs xl:text-sm font-medium text-zinc-500 whitespace-nowrap">/ {language === 'en' ? 'forever' : 'selamanya'}</span>
            </div>
            <p className="text-sm lg:text-xs xl:text-sm text-zinc-500 mt-2">
              {language === 'en' ? 'Try the core features at zero cost. Safe and private.' : 'Coba fitur dasar tanpa biaya. Aman dan privat.'}
            </p>
          </div>

          <ul className="space-y-4 lg:space-y-3 xl:space-y-4 mb-8 flex-1">
            <FeatureItem icon={Check} text={language === 'en' ? 'Interactive Analytics Charts' : 'Grafik Analisis Interaktif'} />
            <FeatureItem text={language === 'en' ? 'Limited to 250 Random Accounts' : 'Terbatas 250 Akun Acak'} isFaded textStyle="text-zinc-500" />
            <FeatureItem icon={Check} text={language === 'en' ? 'Limited PDF Export (250 Accounts)' : 'Ekspor PDF Terbatas (250 Akun)'} iconColor="text-zinc-400" textStyle="text-zinc-600" />
            <FeatureItem text={language === 'en' ? 'Contains Advertisements' : 'Masih Terdapat Iklan'} isFaded textStyle="text-zinc-500" />
            <FeatureItem text={language === 'en' ? 'Limited to 1 Device' : 'Hanya 1 Perangkat'} isFaded textStyle="text-zinc-500" />
          </ul>

          <button 
            type="button"
            className="w-full py-3.5 lg:py-2.5 xl:py-3.5 bg-zinc-100 text-zinc-900 font-semibold rounded-xl hover:bg-zinc-200 transition-colors text-sm xl:text-base mt-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            onClick={handleUploadClick}
          >
            {language === 'en' ? 'Upload ZIP to start' : 'Unggah ZIP untuk mulai'}
          </button>
        </motion.div>

        {/* Premium Plan */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="w-[85vw] max-w-[85vw] md:w-auto md:max-w-none snap-center shrink-0 bg-white rounded-3xl border-2 border-zinc-900 dark:border-zinc-500 p-6 lg:p-5 xl:p-8 shadow-xl flex flex-col relative transition-all h-full"
        >
          <div className="mb-6">
            <h3 className="text-xl lg:text-lg xl:text-2xl font-bold text-zinc-900 mb-2">Premium (Personal)</h3>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-3xl lg:text-2xl xl:text-4xl font-black text-zinc-900 whitespace-nowrap">Rp 25.000</span>
              <span className="text-sm lg:text-xs xl:text-sm font-medium text-zinc-500 whitespace-nowrap">/ {language === 'en' ? 'account' : 'akun'}</span>
            </div>
            <p className="text-sm lg:text-xs xl:text-sm text-zinc-500 mt-2">
              {language === 'en' ? 'One-time payment. Perfect for personal use to check a single account.' : 'Bayar sekali. Cocok untuk penggunaan pribadi pada 1 akun.'}
            </p>
          </div>

          <ul className="space-y-4 lg:space-y-3 xl:space-y-4 mb-8 flex-1">
            <FeatureItem icon={Check} text={language === 'en' ? 'Interactive Analytics Charts' : 'Grafik Analisis Interaktif'} />
            <FeatureItem icon={Check} text={language === 'en' ? 'Reveal 100% Hidden Accounts' : 'Buka 100% Akun (Tanpa Sensor)'} />
            <FeatureItem icon={Check} text={language === 'en' ? 'Export Data to PDF' : 'Bisa Ekspor PDF'} />
            <FeatureItem text={language === 'en' ? 'Contains Advertisements' : 'Masih Terdapat Iklan'} isFaded textStyle="text-zinc-500" />
            <FeatureItem text={language === 'en' ? 'Limited to 1 Account & Device' : 'Hanya 1 Akun & Perangkat'} isFaded textStyle="text-zinc-500" />
          </ul>

          <button 
            type="button"
            className="w-full py-3.5 lg:py-2.5 xl:py-3.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors text-sm xl:text-base mt-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            onClick={handleUploadClick}
          >
            {language === 'en' ? 'Upload ZIP to start' : 'Unggah ZIP untuk mulai'}
          </button>
        </motion.div>

        {/* Premium+ Plan (spans full width on tablet md: to avoid orphan cell) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="w-[85vw] max-w-[85vw] md:w-auto md:max-w-none md:col-span-2 lg:col-span-1 snap-center shrink-0 bg-white rounded-3xl border-2 border-teal-600 p-6 lg:p-5 xl:p-8 shadow-xl shadow-teal-500/10 flex flex-col relative overflow-hidden h-full"
        >
          <div className="absolute top-4 right-4 lg:top-3 lg:right-3 xl:top-5 xl:right-5 bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 text-xs font-bold px-2 py-1 xl:px-3 rounded-full flex items-center gap-1 border border-teal-200 dark:border-teal-500/30 scale-90 lg:scale-75 xl:scale-100 origin-top-right">
            <Star size={12} className="fill-teal-600 dark:fill-teal-400" aria-hidden="true" /> {language === 'en' ? 'BEST VALUE' : 'PALING UNTUNG'}
          </div>

          <div className="mb-6">
            <h3 className="text-xl lg:text-lg xl:text-2xl font-bold text-zinc-900 mb-2 flex items-center gap-1 flex-wrap pr-16 lg:pr-14 xl:pr-0">
              Premium<span className="text-teal-600">+</span> <span className="text-base lg:text-sm xl:text-lg font-medium text-zinc-500 dark:text-zinc-400 ml-1">(Pro)</span>
            </h3>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-3xl lg:text-2xl xl:text-4xl font-black text-zinc-900 whitespace-nowrap">Rp 50.000</span>
              <span className="text-sm lg:text-xs xl:text-sm font-medium text-zinc-500 whitespace-nowrap">/ {language === 'en' ? 'year' : 'tahun'}</span>
            </div>
            <p className="text-sm lg:text-xs xl:text-sm text-zinc-500 mt-2">
              {language === 'en' ? 'Universal license key. Best for creators with multiple accounts.' : 'Lisensi universal. Solusi hemat untuk kreator atau multi-akun.'}
            </p>
          </div>

          <ul className="space-y-4 lg:space-y-3 xl:space-y-4 mb-8 flex-1">
            <FeatureItem icon={Check} text={language === 'en' ? 'Interactive Analytics Charts' : 'Grafik Analisis Interaktif'} iconColor="text-teal-600" textStyle="text-zinc-700 font-medium" />
            <FeatureItem icon={Check} text={language === 'en' ? 'Reveal 100% Hidden Accounts' : 'Buka 100% Akun (Tanpa Sensor)'} iconColor="text-teal-600" textStyle="text-zinc-700 font-medium" />
            <FeatureItem icon={Check} text={language === 'en' ? 'Premium PDF Export' : 'Ekspor PDF Premium'} iconColor="text-teal-600" textStyle="text-zinc-700 font-medium" />
            <FeatureItem icon={Zap} text={language === 'en' ? '100% Ad-Free Experience' : '100% Bersih Tanpa Iklan'} iconColor="text-teal-600 fill-teal-600" textStyle="text-zinc-900 font-bold" />
            <FeatureItem icon={ShieldCheck} text={language === 'en' ? 'Use on Unlimited Devices & Accounts' : 'Bebas Pakai di Banyak Perangkat'} iconColor="text-teal-600" textStyle="text-zinc-900 font-bold" />
          </ul>

          <button 
            type="button"
            className="w-full py-3.5 lg:py-2.5 xl:py-3.5 bg-teal-700 text-white font-bold rounded-xl hover:bg-teal-800 transition-colors text-sm xl:text-base mt-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
            onClick={handleUploadClick}
          >
            {language === 'en' ? 'Get Premium+ License' : 'Dapatkan Lisensi Premium+'}
          </button>
        </motion.div>

      </div>

      {/* Mobile Carousel Indicator Dots */}
      <div className="flex md:hidden items-center justify-center gap-2 mt-2" aria-label={language === 'en' ? 'Pricing plans navigation' : 'Navigasi paket harga'}>
        {['Basic', 'Premium', 'Premium+'].map((label, idx) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            aria-current={activeSlide === idx ? 'true' : undefined}
            onClick={() => {
              const el = carouselRef.current;
              if (!el) return;
              setIsInteracting(true);
              setActiveSlide(idx);
              el.scrollTo({ left: idx * (el.clientWidth * 0.85), behavior: 'smooth' });
            }}
            className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              activeSlide === idx ? 'w-7 bg-emerald-500' : 'w-2.5 bg-zinc-300 dark:bg-zinc-700'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
