import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { OG_IMAGE } from '@/lib/page-meta';

const APEX_BASE = 'https://glassgallery.my.id';
const TITLE = 'Jasa IoT, ESP32 & Pembuatan Aplikasi di Jakarta';
const DESCRIPTION =
  'Jasa pembuatan alat IoT, coding ESP32 dan Arduino, website, dan AI agent. Berbasis di Jakarta, melayani Yogyakarta dan remote seluruh Indonesia.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Azzar Budiyanto` },
  description: DESCRIPTION,
  alternates: { canonical: '/jasa' },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Azzar Budiyanto Portfolio',
    url: '/jasa',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@siapa_hayosiapa',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE.url],
  },
};

const SERVICES = [
  {
    title: 'Jasa pembuatan alat IoT',
    body: 'Dari ide sampai prototipe yang jalan: pemilihan sensor dan modul, rakit ESP32, Arduino atau STM32, koneksi MQTT atau LoRa, sampai dashboard untuk memantau data. Cocok untuk monitoring suhu dan kelembapan, smart farming, otomasi pompa, atau alat untuk praktik di sekolah.',
  },
  {
    title: 'Jasa coding ESP32 dan Arduino',
    body: 'Firmware untuk alat yang sudah ada atau yang baru dirakit: membaca sensor, mengendalikan relay dan motor, mengirim data ke server, dan sistem kontrol PID atau LQR. Saya menulis dan merawat library kontrol AutoTunePID dan AutoLQR untuk Arduino.',
  },
  {
    title: 'Jasa pembuatan website dan aplikasi web',
    body: 'Website profil, dashboard, dan aplikasi web dengan Next.js, React, Node.js, Go, Flask atau Django, termasuk API, database, dan deploy ke cloud. Bisa juga memperbaiki atau mengembangkan aplikasi yang sudah ada.',
  },
  {
    title: 'Jasa pembuatan AI agent dan otomasi',
    body: 'Setup AI agent dengan MCP server, otomasi browser dengan Playwright, dan alur kerja otomatis yang menghubungkan email, spreadsheet, dan sistem internal. Saya developer utama HeLa, runtime MCP open-source untuk AI agent.',
  },
  {
    title: 'Pelatihan mikrokontroler dan IoT',
    body: 'Pelatihan Arduino, ESP32, dan IoT untuk sekolah, kampus, atau tim, dari dasar sampai proyek. Pernah menjadi trainer di Indobot Academy.',
  },
];

const WORK = [
  { href: '/projects/hela', label: 'HeLa MCP Ecosystem', note: 'runtime MCP untuk AI agent' },
  { href: '/projects/autotunepid', label: 'AutoTunePID', note: 'library PID dengan auto-tuning untuk Arduino' },
  { href: '/projects/autolqr', label: 'AutoLQR', note: 'library kontrol LQR untuk Arduino' },
  { href: '/projects/smart-farming-edu-sim', label: 'Smart Farming Mini Edu-Sim', note: 'prototipe IoT ESP32 untuk sekolah dasar, terbit di JINITA' },
];

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${APEX_BASE}/jasa`,
      url: `${APEX_BASE}/jasa`,
      name: TITLE,
      inLanguage: 'id',
      isPartOf: { '@id': `${APEX_BASE}/#website` },
      about: { '@id': `${APEX_BASE}/#service` },
    },
    {
      '@type': 'Service',
      name: 'Jasa IoT, ESP32, website, dan AI agent',
      provider: { '@id': `${APEX_BASE}/#person` },
      areaServed: [
        { '@type': 'City', name: 'Jakarta' },
        { '@type': 'City', name: 'Yogyakarta' },
        { '@type': 'Country', name: 'Indonesia' },
      ],
      serviceType: SERVICES.map((s) => s.title),
      url: `${APEX_BASE}/jasa`,
    },
  ],
});

export default function JasaPage() {
  return (
    <div lang="id" className="page-container section-spacing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <header className="space-y-5 mb-12 max-w-3xl">
        <span className="section-label">Jasa</span>
        <h1 className="heading-lg">Jasa IoT, ESP32, dan pembuatan aplikasi di Jakarta</h1>
        <p className="text-lg text-text leading-relaxed">
          Saya Azzar Budiyanto, engineer IoT dan full-stack. Saya membantu membuat alat IoT, firmware ESP32 dan Arduino,
          website, serta AI agent, dari prototipe sampai siap dipakai.
        </p>
        <p className="text-sm-body">
          Berbasis di Jakarta dan rutin ke Yogyakarta, jadi pertemuan langsung di dua kota itu bisa diatur. Untuk kota lain,
          pekerjaan dilakukan remote dengan pembaruan berkala.
        </p>
      </header>

      <section aria-labelledby="layanan" className="mb-14 max-w-4xl">
        <h2 id="layanan" className="heading-md mb-6">Layanan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SERVICES.map((s) => (
            <div key={s.title} className="card-surface p-7 space-y-3">
              <h3 className="font-display text-lg font-medium">{s.title}</h3>
              <p className="text-sm-body">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="cara-kerja" className="mb-14 max-w-3xl space-y-4">
        <h2 id="cara-kerja" className="heading-md">Cara kerja</h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm-body">
          <li>Kirim brief lewat <Link href="/contact" className="text-accent underline">halaman kontak</Link>: tujuan, batasan, anggaran, dan tenggat.</li>
          <li>Saya membaca brief, lalu membalas lewat email dengan pertanyaan atau usulan langkah berikutnya.</li>
          <li>Ruang lingkup, milestone, dan pembayaran disepakati sebelum pengerjaan dimulai.</li>
          <li>Pengerjaan dengan pembaruan berkala, lalu serah terima kode dan dokumentasi.</li>
        </ol>
        <p className="text-sm-body">
          Perkiraan biaya bisa dihitung di <Link href="/contact" className="text-accent underline">kalkulator proyek</Link>. Rincian tarif
          ada di <Link href="/services" className="text-accent underline">halaman layanan</Link> (bahasa Inggris).
        </p>
      </section>

      <section aria-labelledby="contoh" className="mb-14 max-w-3xl space-y-4">
        <h2 id="contoh" className="heading-md">Contoh karya</h2>
        <ul className="space-y-2 text-sm-body">
          {WORK.map((w) => (
            <li key={w.href}>
              <Link href={w.href} className="text-accent underline">{w.label}</Link>: {w.note}
            </li>
          ))}
        </ul>
        <p className="text-sm-body">
          Semua repositori ada di <Link href="/projects" className="text-accent underline">halaman proyek</Link>.
        </p>
      </section>

      <section className="card-surface p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-4xl">
        <p className="text-sm-body">Punya proyek IoT, website, atau otomasi? Ceritakan kebutuhannya.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className="btn-primary">Kirim brief <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link href="/book" className="btn-ghost">Jadwalkan panggilan</Link>
        </div>
      </section>
    </div>
  );
}
