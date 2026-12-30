'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { Globe, Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlotcatMark } from '@/components/ui/blotcat-logo';

type NavLabel =
  | 'navHome'
  | 'navAbout'
  | 'navServices'
  | 'navBlog'
  | 'navPortfolio'
  | 'navArcade'
  | 'navContact'
  | 'navJournalEssays'
  | 'navSponsored'
  | 'navWriteForUs'
  | 'navPublications';

type NavItem = { href: string; labelKey: NavLabel; children?: { href: string; labelKey: NavLabel }[] };

const navItems: NavItem[] = [
  { href: '/', labelKey: 'navHome' },
  { href: '/about', labelKey: 'navAbout' },
  { href: '/services', labelKey: 'navServices' },
  {
    href: '/blog',
    labelKey: 'navBlog',
    children: [
      { href: '/blog', labelKey: 'navJournalEssays' },
      { href: '/publications', labelKey: 'navPublications' },
      { href: '/sponsored', labelKey: 'navSponsored' },
      { href: '/write-for-us', labelKey: 'navWriteForUs' },
    ],
  },
  { href: '/projects', labelKey: 'navPortfolio' },
  { href: '/arcade', labelKey: 'navArcade' },
  { href: '/contact', labelKey: 'navContact' },
];

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isActive = (href: string) =>
    pathname === href;
  const isSectionActive = (item: NavItem) =>
    isActive(item.href) ||
    !!item.children?.some((child) => pathname === child.href || pathname.startsWith(`${child.href}/`));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isOpen]);

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'id' : 'en';
    setLanguage(nextLang);
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-paper/80 backdrop-blur-xl border-b border-border' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between gap-3 xl:gap-8">
        
        <Link href="/" aria-label={language === 'id' ? 'Azzar, beranda' : 'Azzar, home'} className="flex items-center gap-3 group shrink-0" onClick={() => setIsOpen(false)}>
          <BlotcatMark placement="navbar" />
          <span className="font-display font-semibold tracking-tight whitespace-nowrap text-sm">
            Azzar<span className="text-accent">.</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) =>
            item.children ? (
              <div key={item.href} className="relative group">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  aria-haspopup="true"
                  className={`nav-link inline-flex items-center gap-1 px-2 xl:px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.15em] rounded-md transition-colors ${isSectionActive(item) ? 'nav-link-active' : 'text-text hover:text-accent'}`}
                >
                  {t(item.labelKey)}
                  <ChevronDown size={11} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </Link>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute left-0 top-full pt-2 z-50">
                  <ul
                    aria-label={`${t(item.labelKey)} ${t('navSubmenu')}`}
                    className="min-w-[11rem] rounded-lg border border-border bg-paper shadow-lg p-1.5"
                  >
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={isActive(child.href) ? 'page' : undefined}
                          className={`block px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.12em] rounded-md transition-colors ${isActive(child.href) ? 'text-accent bg-paper-3' : 'text-text hover:text-accent hover:bg-paper-3'}`}
                        >
                          {t(child.labelKey)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`nav-link px-2 xl:px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.15em] rounded-md transition-colors ${isActive(item.href) ? 'nav-link-active' : 'text-text hover:text-accent'}`}
              >
                {t(item.labelKey)}
              </Link>
            )
          )}
        </div>

        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={toggleLanguage}
            aria-label={language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
            className="hidden sm:flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-widest text-text hover:text-text-2 border-l border-border pl-5 h-8 transition-colors"
          >
            <Globe size={12} />
            {language.toUpperCase()}
          </button>
          
          <Link href="/contact" className="hidden md:flex btn-primary !py-2 !px-4 text-[0.65rem]">
            {t('hireMe')} <ArrowUpRight size={12} />
          </Link>

          <button 
            type="button"
            className="lg:hidden p-2 text-text-2 hover:text-accent transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? (language === 'id' ? 'Tutup menu' : 'Close menu') : (language === 'id' ? 'Buka menu' : 'Open menu')}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-16 left-0 right-0 bg-paper border-b border-border lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <div className="p-6 space-y-1">
              {navItems.map((item, i) => (
                <motion.div 
                  key={item.href} 
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link 
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className={`flex items-center justify-between py-3 px-4 font-display text-lg font-medium rounded-md transition-colors ${isSectionActive(item) ? 'text-accent' : 'text-text-2 hover:text-accent hover:bg-paper-3'}`}
                  >
                    {t(item.labelKey)}
                    <ArrowUpRight size={14} className="opacity-30" />
                  </Link>
                  {item.children && (
                    <div className="ml-4 pl-3 border-l border-border space-y-0.5 mb-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={isActive(child.href) ? 'page' : undefined}
                          className={`block py-2 px-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] rounded-md transition-colors ${isActive(child.href) ? 'text-accent' : 'text-text hover:text-accent hover:bg-paper-3'}`}
                        >
                          {t(child.labelKey)}
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
              <div className="pt-4 mt-4 border-t border-border">
                <button onClick={toggleLanguage} className="flex items-center gap-3 py-3 px-4 font-mono text-xs uppercase tracking-widest text-text hover:text-text-2 w-full transition-colors">
                  <Globe size={14} /> {language === 'en' ? 'Switch to Indonesian' : 'Switch to English'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
