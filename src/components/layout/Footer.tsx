import { useLanguage } from '@/i18n/LanguageContext';
import Link from 'next/link';
import { Shield, FileText } from 'lucide-react';
import EmailSupportLink from '../shared/EmailSupportLink';

export default function Footer() {
  const { t, language } = useLanguage();
  
  return (
    <footer className="w-full mt-auto bg-zinc-950 border-t border-zinc-800 pt-10 pb-24 md:pb-28 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-[100px] relative z-10">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-8 border-b border-zinc-800 pb-8">
          
          {/* Logo & Slogan */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Followins Logo" width={44} height={44} className="w-11 h-11 object-contain" />
            <div>
              <span className="font-bold text-xl tracking-tight text-white font-mono block">
                FOLLOWINS
              </span>
              <p className="text-zinc-400 font-normal text-sm mt-1">
                {t('footerText')}
              </p>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            <Link href="/privacy" className="min-h-[32px] py-1.5 px-1 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors font-medium text-sm group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
              <Shield size={16} className="text-emerald-500 shrink-0" aria-hidden="true" />
              {t('privacyPolicy')}
            </Link>
            <Link href="/terms" className="min-h-[32px] py-1.5 px-1 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors font-medium text-sm group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
              <FileText size={16} className="text-emerald-500 shrink-0" aria-hidden="true" />
              {t('termsOfService')}
            </Link>
            <EmailSupportLink 
              className="min-h-[32px] py-1.5 px-1 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors font-medium text-sm group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" 
              showIcon={true} 
            />
          </div>

        </div>
        
        {/* Bottom Bar */}
        <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 font-light text-sm text-zinc-500">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} FOLLOWINS. {language === 'en' ? 'ALL RIGHTS RESERVED.' : 'HAK CIPTA DILINDUNGI.'}
          </p>
          <div className="flex items-center gap-4">
            <p className="flex items-center gap-2">
              {language === 'en' ? 'A PROJECT BY' : 'SEBUAH PROYEK DARI'} 
              <span className="font-medium text-zinc-300 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-xs">AMATAMA.INC</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
