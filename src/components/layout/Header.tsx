"use client";

import { Globe, ArrowUpCircle, Moon, Sun, Menu, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import AccountSwitcher from '../shared/AccountSwitcher';

interface HeaderProps {
  showNav?: boolean;
  currentUsername?: string | null;
  onSwitchAccount?: (username: string) => void;
  triggerRefresh?: number;
}

export default function Header({ showNav = true, currentUsername = null, onSwitchAccount, triggerRefresh = 0 }: HeaderProps = {}) {
  const { t, language, toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [hasAccounts, setHasAccounts] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      router.push('/');
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (pathname === '/') {
      const el = document.getElementById(id);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    } else {
      router.push('/#' + id);
    }
  };

  return (
    <header className="flex items-center justify-between px-4 md:px-8 lg:px-[100px] bg-white sticky top-0 z-50 border-b border-zinc-200 h-16 md:h-[72px] transition-colors duration-300">
      <button
        type="button"
        onClick={scrollToTop}
        className="flex items-center gap-2 sm:gap-2.5 cursor-pointer group min-w-0 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Followins Logo" width={36} height={36} className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105" />
        <span className="font-bold text-base sm:text-lg tracking-tight text-zinc-900 font-mono truncate">
          FOLLOWINS
        </span>
      </button>

      {/* Desktop Navigation */}
      {showNav && (
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1 lg:gap-2 h-full">
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {t('navHowItWorks')}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {t('navFeatures')}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('pricing')}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {language === 'en' ? 'Pricing' : 'Harga'}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('faq')}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {t('navFaq')}
          </button>
        </nav>
      )}

      <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 shrink-0">
        <button 
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex items-center justify-center w-9 h-9 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors hover:text-zinc-900 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          title="Toggle Dark Mode"
        >
          {isDark ? <Sun className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" /> : <Moon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />}
        </button>

        <button 
          type="button"
          onClick={toggleLanguage}
          aria-label="Toggle Language"
          className="flex items-center justify-center sm:gap-1.5 text-xs sm:text-sm font-medium text-zinc-600 w-9 h-9 sm:w-auto sm:px-3 sm:py-2 hover:bg-zinc-100 rounded-lg transition-colors hover:text-zinc-900 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          title="Toggle Language"
        >
          <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap font-mono text-xs">{t('langSwitch')}</span>
        </button>

        {showNav && !hasAccounts && (
          <button 
            type="button"
            onClick={scrollToTop}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 lg:px-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs lg:text-sm font-semibold rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            {t('navUpload')}
            <ArrowUpCircle size={16} aria-hidden="true" />
          </button>
        )}

        {onSwitchAccount && (
          <AccountSwitcher 
            currentUsername={currentUsername} 
            onSwitchAccount={onSwitchAccount} 
            triggerRefresh={triggerRefresh} 
            onHasAccounts={setHasAccounts}
          />
        )}

        {showNav && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? (language === 'en' ? 'Close menu' : 'Tutup menu') : (language === 'en' ? 'Open menu' : 'Buka menu')}
            className="flex md:hidden items-center justify-center w-9 h-9 text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {showNav && mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-zinc-200 px-4 py-4 z-50 shadow-lg"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {t('navHowItWorks')}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {t('navFeatures')}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {language === 'en' ? 'Pricing' : 'Harga'}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {t('navFaq')}
            </button>
            <div className="pt-2 mt-2 border-t border-zinc-200">
              <button
                type="button"
                onClick={scrollToTop}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-sm font-semibold rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {t('navUpload')}
                <ArrowUpCircle size={16} aria-hidden="true" />
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
