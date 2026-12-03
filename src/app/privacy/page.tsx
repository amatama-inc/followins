"use client";

import LegalPageLayout from '@/components/layout/LegalPageLayout';
import { useLanguage } from '@/i18n/LanguageContext';
import EmailSupportLink from '@/components/shared/EmailSupportLink';

const LAST_UPDATED_ID = "3 Desember 2026";
const LAST_UPDATED_EN = "December 3, 2026";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <>
    <h2 className="text-fluid-h3 font-bold text-white mt-8 mb-4 text-left">{title}</h2>
    {children}
  </>
);

export default function PrivacyPolicy() {
  const { language } = useLanguage();
  const isId = language === 'id';

  return (
    <LegalPageLayout>
      <div className="space-y-6 text-fluid-p text-zinc-400 leading-relaxed text-left">
        <h1 className="text-fluid-h2 font-extrabold text-white mb-2 text-left">
          {isId ? 'Kebijakan Privasi' : 'Privacy Policy'}
        </h1>
        <p className="text-sm text-zinc-500 mb-8 text-left">
          {isId ? 'Terakhir diperbarui:' : 'Last updated:'} {isId ? LAST_UPDATED_ID : LAST_UPDATED_EN}
        </p>

        {isId ? (
          <>
            <p>Selamat datang di Followins. Kebijakan Privasi ini menjelaskan bagaimana kami mengumpulkan, menggunakan, dan melindungi informasi Anda saat Anda menggunakan layanan kami sesuai prinsip <strong className="text-white">Privacy-by-Design</strong> (UU PDP No. 27 Tahun 2022 &amp; GDPR). Perlindungan data Anda adalah prioritas utama kami.</p>

            <Section title="1. Pengumpulan dan Pemrosesan Data (100% Client-Side)">
              <p>Followins memproses arsip data Instagram secara 100% di sisi klien (Client-Side). Ini berarti:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Semua ekstraksi file ZIP, perbandingan daftar pengikut, pelabelan CRM, dan pembuatan laporan PDF dilakukan <strong>sepenuhnya di dalam browser perangkat Anda</strong>.</li>
                <li>Kami <strong>TIDAK PERNAH</strong> mengunggah file ZIP Instagram Anda, daftar pengikut, laporan analisis, atau kata sandi akun Instagram ke server kami (0 byte transmisi).</li>
                <li>Kami tidak memerlukan login akun Instagram maupun akses API Instagram Anda.</li>
              </ul>
            </Section>

            <Section title="2. Penyimpanan Lokal (IndexedDB, LocalStorage, & SessionStorage)">
              <p>Untuk menghadirkan fitur multi-akun, pelacakan riwayat, label CRM, dan preferensi antarmuka tanpa server penyimpanan, Followins memanfaatkan penyimpanan lokal pada browser perangkat Anda:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>IndexedDB (<code>FollowinsDB</code>):</strong> Menyimpan hasil analisis akun, snapshot riwayat perbandingan, dan label CRM agar tetap aman meskipun akun berukuran besar.</li>
                <li><strong>LocalStorage:</strong> Menyimpan preferensi bahasa, tema gelap/terang, ringkasan riwayat terakhir, status akses perangkat, serta penanda kuota anti-penyalahgunaan.</li>
                <li><strong>SessionStorage:</strong> Menyimpan hitungan klik harian sementara untuk fitur daftar gratis pada sesi tab saat ini.</li>
                <li><strong>Kendali Penghapusan Penuh:</strong> Seluruh data tersebut tetap berada di perangkat Anda. Anda dapat menghapus data per akun kapan saja melalui menu <em>Account Switcher</em> (ikon hapus) atau menghapus total seluruh data lewat pengaturan browser (<em>Clear Site Data / Cache</em>).</li>
              </ul>
            </Section>

            <Section title="3. Layanan Pihak Ketiga (Sub-Processors)">
              <p>Untuk menjaga keamanan, keandalan, dan dukungan teknis, kami menggunakan layanan pihak ketiga terbatas berikut (tidak ada yang menerima isi file ZIP Instagram Anda):</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Vercel Analytics &amp; Speed Insights:</strong> Mengumpulkan metrik performa halaman dan kunjungan secara anonim tanpa cookie pelacakan lintas situs.</li>
                <li><strong>Cloudflare Turnstile &amp; Edge Security:</strong> Melindungi formulir unggah dari bot/spam serta membatasi laju permintaan (<em>rate limiting</em> berbasis IP sementara maksimal 120 detik).</li>
                <li><strong>FingerprintJS (Lokal Browser):</strong> Digunakan secara lokal di browser untuk mencegah penyalahgunaan kuota unggah gratis (20 kali/bulan per perangkat), bukan untuk melacak aktivitas pribadi lintas situs.</li>
                <li><strong>Resend:</strong> Hanya digunakan jika Anda secara sukarela mengirimkan tiket bantuan melalui formulir <em>Contact Support</em> (mengirim alamat email dan pesan Anda ke tim dukungan kami).</li>
                <li><strong>Gerbang Pembayaran Komersial (Midtrans / Xendit):</strong> <em>Akan diterapkan secara resmi saat fitur pembayaran komersial diaktifkan penuh.</em> Selama fitur pembayaran komersial belum aktif di mode produksi, Followins tidak mengumpulkan atau memproses data kartu kredit maupun transaksi finansial Anda.</li>
              </ul>
            </Section>

            <Section title="4. Keamanan Keuangan & Pembayaran">
              <p>Kami tidak pernah mengelola atau menyimpan detail kartu kredit maupun informasi sensitif perbankan Anda. Apabila fitur pembayaran komersial (QRIS/e-Wallet) telah diaktifkan, seluruh transaksi akan diproses langsung oleh gerbang pembayaran berlisensi sesuai standar keamanan mereka. Harap berhati-hati terhadap penipuan (phishing) yang mengatasnamakan Followins di luar platform resmi kami.</p>
            </Section>

            <Section title="5. Data yang Diekspor (PDF & Backup Lokal)">
              <p>Saat Anda mengekspor laporan PDF atau file cadangan lokal (<code>.followins.json</code>), file tersebut dibuat dan disimpan sepenuhnya di perangkat Anda. Kami tidak menyimpan salinan file ekspor Anda. Anda bertanggung jawab penuh atas keamanan, privasi, dan distribusi file yang Anda unduh.</p>
            </Section>

            <Section title="6. Anak-anak di Bawah Umur">
              <p>Layanan kami tidak ditujukan untuk anak-anak di bawah usia 13 tahun. Karena pemrosesan data Instagram berjalan murni di perangkat klien, kami tidak pernah secara sengaja mengumpulkan data pribadi dari anak-anak.</p>
            </Section>

            <Section title="7. Perubahan Kebijakan">
              <p>Kami dapat memperbarui Kebijakan Privasi ini sewaktu-waktu apabila terdapat penambahan fitur atau perubahan regulasi. Tanggal efektif pada bagian atas halaman ini akan selalu diperbarui setiap kali terdapat revisi.</p>
            </Section>

            <Section title="8. Hubungi Kami & Penghapusan Tiket">
              <p>Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini atau ingin meminta penghapusan riwayat email tiket dukungan Anda, silakan hubungi kami melalui <EmailSupportLink />.</p>
            </Section>
          </>
        ) : (
          <>
            <p>Welcome to Followins. This Privacy Policy explains how we collect, use, and protect your information when you use our services under a <strong className="text-white">Privacy-by-Design</strong> approach (Indonesian Personal Data Protection Law No. 27/2022 &amp; GDPR). Protecting your data is our highest priority.</p>

            <Section title="1. Data Collection and Processing (100% Client-Side)">
              <p>Followins processes your Instagram data archive 100% on the client side. This means:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>All ZIP file extraction, follower/following comparisons, CRM labeling, and PDF report generation happen <strong>entirely inside your device&apos;s browser</strong>.</li>
                <li>We <strong>NEVER</strong> upload your Instagram ZIP file, follower lists, analysis reports, or Instagram credentials to our servers (0 bytes transmitted).</li>
                <li>We do not require Instagram login or direct Instagram API access.</li>
              </ul>
            </Section>

            <Section title="2. Local Storage (IndexedDB, LocalStorage, & SessionStorage)">
              <p>To support multi-account switching, comparison history, CRM labels, and UI preferences without a backend database, Followins uses browser-local storage on your device:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>IndexedDB (<code>FollowinsDB</code>):</strong> Stores parsed account results, historical comparison snapshots, and CRM labels safely even for large accounts.</li>
                <li><strong>LocalStorage:</strong> Stores language preferences, dark/light theme, recent scan summary, local unlock state, and anti-abuse quota counters.</li>
                <li><strong>SessionStorage:</strong> Temporarily tracks daily free-tier profile click counts for the current browser session.</li>
                <li><strong>Full Deletion Control:</strong> All of this data stays strictly on your device. You can delete individual account data at any time via the <em>Account Switcher</em> menu or wipe everything through your browser&apos;s <em>Clear Site Data / Cache</em> settings.</li>
              </ul>
            </Section>

            <Section title="3. Third-Party Services (Sub-Processors)">
              <p>To ensure security, reliability, and customer support, we use the following limited third-party services (none of which ever receive your Instagram ZIP contents):</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Vercel Analytics &amp; Speed Insights:</strong> Collects anonymous page performance and traffic metrics without cross-site tracking cookies.</li>
                <li><strong>Cloudflare Turnstile &amp; Edge Security:</strong> Protects the upload form against bots/spam and enforces temporary IP-based rate limiting (max 120 seconds TTL).</li>
                <li><strong>FingerprintJS (Browser-Local):</strong> Used locally in the browser strictly to enforce the free monthly upload limit (20 uploads/month per device), not for cross-site tracking.</li>
                <li><strong>Resend:</strong> Used only when you voluntarily submit a help ticket via the <em>Contact Support</em> form (forwarding your email address and message to our support team).</li>
                <li><strong>Commercial Payment Gateway (Midtrans / Xendit):</strong> <em>Will apply when commercial payments are officially enabled.</em> While commercial payments are disabled or in simulation/sandbox mode, Followins does not collect or process any payment card or financial details.</li>
              </ul>
            </Section>

            <Section title="4. Financial & Payment Security">
              <p>We never manage or store your sensitive banking or card details. When commercial payments (QRIS/e-Wallet) are enabled, transactions are processed directly by licensed payment gateway providers under their respective security standards. Please stay vigilant against phishing impersonating Followins outside our official domain.</p>
            </Section>

            <Section title="5. Exported Data (PDF & Local Backups)">
              <p>When you export a PDF report or a local backup file (<code>.followins.json</code>), the file is generated and saved strictly on your device. We do not keep any copy of your exported files. You are solely responsible for the security, privacy, and distribution of files you download.</p>
            </Section>

            <Section title="6. Children Under Age">
              <p>Our service is not directed to children under the age of 13. Because Instagram archive processing runs purely on the client device, we never knowingly collect personal information from children.</p>
            </Section>

            <Section title="7. Changes to This Privacy Policy">
              <p>We may update this Privacy Policy from time to time as features or regulations evolve. The effective date at the top of this page will always reflect the latest revision.</p>
            </Section>

            <Section title="8. Contact Us & Support Ticket Deletion">
              <p>If you have any questions about this Privacy Policy or wish to request deletion of your support ticket emails, please contact us via our <EmailSupportLink />.</p>
            </Section>
          </>
        )}
      </div>
    </LegalPageLayout>
  );
}
