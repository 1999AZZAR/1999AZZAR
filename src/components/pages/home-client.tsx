'use client';

import { ArrowUpRight, Cpu, Activity, Globe, Newspaper, Shield, Gamepad2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import RotatingSkills from '@/components/ui/rotating-skills';
import { useLanguage } from '@/context/LanguageContext';
import type { Variants } from 'framer-motion';
import { fadeUp } from '@/lib/motion';

const heroStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};
import FeaturedProjects from '@/components/ui/featured-projects';

export default function HomeClient() {
  const { t, language } = useLanguage();
  const currentYear = new Date().getFullYear();
  const currentHalf = new Date().getMonth() < 6
    ? (language === 'id' ? 'PERTAMA' : 'FIRST')
    : (language === 'id' ? 'KEDUA' : 'SECOND');

  return (
    <motion.div
      variants={heroStagger}
      initial="hidden"
      animate="visible"
      className="page-container"
    >
      {/* HERO */}
      <section className="section-spacing border-b border-border pb-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-8 space-y-10">
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <Cpu size={14} className="text-accent" strokeWidth={1.5} />
              <span className="section-label">{t('homeTagline' as any)}</span>
              <span className="stamp ml-2 hidden sm:inline-flex">{t('homeActive' as any)}</span>
            </motion.div>

            <h1 className="heading-xl !text-[clamp(2.8rem,8vw,5.5rem)] !font-[500] tracking-[-0.03em] leading-[0.95]">
              Azzar<br />
              <span className="gradient-text">Budiyanto</span>
            </h1>

            <p className="text-lg md:text-xl text-text leading-relaxed max-w-2xl font-[350]" dangerouslySetInnerHTML={{ __html: t('heroQuote' as any) }} />

            <motion.div variants={fadeUp} className="flex flex-wrap gap-4 pt-2">
              <Link href="/projects" className="btn-primary">
                <Shield size={12} /> {t('navPortfolio' as any)} <ArrowUpRight size={14} />
              </Link>
              <Link href="/about" className="btn-ghost">
                {t('navAbout' as any)}
              </Link>
              <Link href="/contact" className="btn-ghost">
                {t('hireMe' as any)} <ArrowUpRight size={14} />
              </Link>
            </motion.div>

            <motion.p variants={fadeUp} className="typewriter text-text/30 text-[0.7rem]">
              {t('homeSystemReady' as any)}
            </motion.p>
          </div>

          <motion.div variants={fadeUp} className="lg:col-span-4 hidden lg:flex flex-col items-end justify-end">
            <div className="typewriter text-[0.55rem] uppercase tracking-[0.3em] text-text/30 [writing-mode:vertical-lr] border-r border-border pr-4 h-48">
              ARCHIVAL_REF_001999
            </div>
          </motion.div>
        </div>
      </section>

      {/* WHAT I BUILD */}
      <motion.div variants={fadeUp}>
        <FeaturedProjects
          heading={language === 'id' ? 'Yang saya bangun' : 'What I build'}
          className="section-spacing border-b border-border pb-16 md:pb-20"
        />
      </motion.div>

      {/* STATUS + SKILLS */}
      <section className="section-spacing">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={fadeUp} className="card-surface p-8 md:p-10 space-y-6">
            <div className="flex items-center gap-2.5">
              <Activity size={14} className="text-accent" strokeWidth={1.5} />
              <span className="section-label">{t('statusTitle' as any)}</span>
              <span className="stamp ml-auto text-[0.5rem]">{t('homeLive' as any)}</span>
            </div>
            <p className="heading-lg !text-[clamp(2rem,5vw,3.5rem)] gradient-text !font-[500]">
              {t('statusOnline' as any)}
            </p>
            <p className="text-sm-body">
              {t('statusAvailability' as any).replace('${half}', currentHalf).replace('${year}', currentYear.toString())}
            </p>
            <div className="typewriter text-[0.65rem] text-text/30">
              &gt; uptime: {(365 * 5 + Math.floor((Date.now() - new Date('2018-10-01').getTime()) / 86400000)).toLocaleString()} days
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="card-surface bg-paper-3/50 p-8 md:p-10 space-y-6">
            <div className="flex items-center gap-2.5">
              <Globe size={14} className="text-accent" strokeWidth={1.5} />
              <span className="section-label">{t('specializationTitle' as any)}</span>
            </div>
            <p className="heading-lg !font-[500]">
              {t('masteringArt' as any)}
            </p>
            <div className="h-12">
              <RotatingSkills />
            </div>
            <div className="pt-4 border-t border-border flex items-center justify-between">
              <Link href="/about" className="mono-meta hover:text-accent transition-colors inline-flex items-center gap-1.5">
                {t('aboutIdentityTitle' as any)} <ArrowUpRight size={10} />
              </Link>
              <span className="typewriter text-[0.55rem] text-text/20">{t('homeCoreCompetency' as any)}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* INTERACTIVE LAB */}
      <motion.section variants={fadeUp} className="card-surface p-6 md:p-8 mb-12 md:mb-16 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <span className="section-label"><Gamepad2 size={14}/> INTERACTIVE_LAB</span>
          <h2 className="heading-md">Engineering Arcade</h2>
          <p className="text-sm-body max-w-lg">{language === 'id' ? 'Mainkan enam game gratis: Snake, Brick Breaker, Pong, puzzle jaringan, Space Shooter, dan kuis. Tanpa login.' : 'Six free browser games: Snake, Brick Breaker, Pong, network puzzles, Space Shooter and engineering quiz. No login.'}</p>
        </div>
        <Link href="/arcade" className="btn-ghost shrink-0 self-start sm:self-auto">{language === 'id' ? 'Masuk lab' : 'Enter the lab'} <ArrowUpRight size={14}/></Link>
      </motion.section>

      {/* JOURNAL */}
      <section>
        <motion.div variants={fadeUp} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-6 border-b border-border mb-8">
          <div>
            <span className="section-label">{t('fromTheLab' as any)}</span>
            <h2 className="heading-lg mt-2">{t('journalTitle' as any)}</h2>
          </div>
          <Link href="/blog" className="btn-ghost !py-2 !px-4 shrink-0">
            {t('viewAllThoughts' as any)} <ArrowUpRight size={12} />
          </Link>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Link href="/blog" className="card-surface block p-8 md:p-10 space-y-6 group">
            <div className="flex items-center gap-3">
              <Newspaper size={16} className="text-accent" strokeWidth={1.5} />
              <span className="typewriter text-[0.65rem] uppercase tracking-[0.1em] text-text/50">{t('homeLatestEntry' as any)}</span>
              <span className="stamp ml-auto text-[0.5rem]">{t('homeNew' as any)}</span>
            </div>
            <p className="heading-md group-hover:text-accent transition-colors">
              &ldquo;{t('blogQuote' as any)}&rdquo;
            </p>
            <div className="flex items-center gap-2 text-sm-body">
              <span className="mono-meta">{t('homeReadMore' as any)}</span>
              <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </Link>
        </motion.div>
      </section>
    </motion.div>
  );
}
