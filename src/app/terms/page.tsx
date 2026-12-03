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

export default function TermsAndConditions() {
  const { language } = useLanguage();
  const isId = language === 'id';

  return (
    <LegalPageLayout>
      <div className="space-y-6 text-fluid-p text-zinc-400 leading-relaxed text-left">
        <h1 className="text-fluid-h2 font-extrabold text-white mb-2 text-left">
          {isId ? 'Syarat & Ketentuan' : 'Terms & Conditions'}
        </h1>
        <p className="text-sm text-zinc-500 mb-8 text-left">
          {isId ? 'Terakhir diperbarui:' : 'Last updated:'} {isId ? LAST_UPDATED_ID : LAST_UPDATED_EN}
        </p>

        {isId ? (
          <>
            <p>Selamat datang di Followins. Dengan mengakses dan menggunakan layanan kami, Anda menyetujui untuk terikat oleh Syarat dan Ketentuan berikut. Jika Anda tidak setuju dengan bagian mana pun dari syarat ini, mohon untuk tidak menggunakan layanan kami.</p>

            <Section title="1. Deskripsi Layanan">
              <p>Followins adalah alat bantu berbasis web dan aplikasi pendamping yang memproses file ZIP ekspor data Instagram secara 100% lokal di perangkat Anda (<em>Client-Side</em>) untuk menganalisis daftar pengikut (<em>followers</em>) dan yang diikuti (<em>following</em>), serta mengekspor hasil analisis (seperti laporan PDF dan cadangan lokal <code>.followins.json</code>). Layanan ini disediakan &quot;sebagaimana adanya&quot; tanpa jaminan apa pun.</p>
            </Section>

            <Section title="2. Penggunaan Layanan Secara Wajar">
              <ul className="list-disc pl-5 space-y-2">
                <li>Anda setuju untuk menggunakan layanan ini secara wajar, mematuhi hukum yang berlaku, serta menghormati privasi pihak lain.</li>
                <li>Anda bertanggung jawab penuh atas data yang Anda ekspor dari layanan kami (termasuk laporan PDF). Anda setuju untuk tidak menggunakan data yang diekspor untuk tujuan ilegal, pelecehan, pencemaran nama baik, atau niat buruk lainnya.</li>
                <li>Anda dilarang keras mencoba memanipulasi, meretas (<em>hack</em>), melakukan spam terhadap infrastruktur keamanan (Cloudflare Turnstile / Edge Rate Limit / formulir bantuan), atau merekayasa balik komponen keamanan layanan ini.</li>
                <li>Penyalahgunaan sistem dapat mengakibatkan pemblokiran akses ke layanan secara permanen tanpa pengembalian dana.</li>
              </ul>
            </Section>

            <Section title="3. Layanan Premium & Status Pembayaran Komersial">
              <p>Followins menyediakan tingkatan fitur gratis (dengan batas tampilan 250 akun dan ekspor PDF terbatas 250 akun) serta opsi fitur Premium/Premium+ (membuka seluruh akun tanpa sensor, ekspor PDF penuh, dan pengalaman bebas iklan).</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Status Pembayaran:</strong> Apabila fitur pembayaran komersial sedang dalam mode pratinjau/simulasi, tidak ada penagihan uang nyata yang dilakukan. Saat pembayaran komersial resmi diaktifkan, transaksi akan diproses melalui penyedia gerbang pembayaran berlisensi (seperti Midtrans/Xendit).</li>
                <li>Semua transaksi komersial yang telah terkonfirmasi bersifat final. Harap uji layanan pada mode gratis terlebih dahulu sebelum melakukan pembelian.</li>
                <li>Akses lisensi Premium/Premium+ berlaku sesuai ketentuan paket yang dipilih terhitung sejak pembayaran berhasil dikonfirmasi.</li>
              </ul>
            </Section>

            <Section title="4. Kebijakan Pengembalian Dana (Refund)">
              <p>Untuk transaksi komersial yang sudah aktif, karena sifat produk digital ini, kami <strong className="text-white">TIDAK MENYEDIAKAN PENGEMBALIAN DANA (REFUND)</strong> setelah akses lisensi Premium berhasil diberikan. Pengecualian hanya dapat diberikan (atas diskresi kami sepenuhnya) jika terjadi kesalahan teknis fatal dari pihak kami yang menyebabkan layanan premium sama sekali tidak dapat digunakan selama lebih dari 48 jam.</p>
            </Section>

            <Section title="5. Batasan Tanggung Jawab">
              <p>Followins tidak berafiliasi, didukung oleh, atau terkait secara resmi dengan Instagram atau Meta Platforms, Inc. Kami tidak bertanggung jawab atas kerugian, kehilangan data lokal perangkat, atau penangguhan akun Instagram Anda yang mungkin terjadi (karena aplikasi ini murni bekerja secara pasif luring terhadap file ZIP dan tidak pernah berinteraksi dengan API Instagram Anda secara langsung). Selanjutnya, kami juga tidak bertanggung jawab atas bagaimana Anda mendistribusikan atau menggunakan data yang diekspor dari aplikasi kami.</p>
            </Section>

            <Section title="6. Perubahan Syarat & Ketentuan">
              <p>Kami berhak untuk memodifikasi atau mengganti Syarat dan Ketentuan ini kapan saja. Tanggal efektif pada bagian atas halaman akan diperbarui setiap kali terdapat perubahan. Penggunaan layanan kami yang berkelanjutan setelah modifikasi merupakan penerimaan Anda terhadap syarat baru tersebut.</p>
            </Section>

            <Section title="7. Hubungi Kami">
              <p>Jika Anda memiliki pertanyaan mengenai Syarat dan Ketentuan ini, silakan hubungi kami melalui <EmailSupportLink />.</p>
            </Section>
          </>
        ) : (
          <>
            <p>Welcome to Followins. By accessing and using our services, you agree to be bound by the following Terms and Conditions. If you do not agree with any part of these terms, please do not use our services.</p>

            <Section title="1. Description of Service">
              <p>Followins is a web-based utility tool and companion app that processes Instagram data export ZIP files 100% locally on your device (<em>Client-Side</em>) to analyze followers and following lists, and export analysis results (such as PDF reports and local <code>.followins.json</code> backups). The service is provided &quot;as is&quot; without any warranties.</p>
            </Section>

            <Section title="2. Acceptable Use">
              <ul className="list-disc pl-5 space-y-2">
                <li>You agree to use this service fairly, in compliance with applicable laws, and while respecting the privacy of others.</li>
                <li>You are solely responsible for the data you export from our service (including PDF reports). You agree not to use exported data for illegal, harassing, defamatory, or malicious purposes.</li>
                <li>You are strictly prohibited from attempting to manipulate, hack, spam security infrastructure (Cloudflare Turnstile / Edge Rate Limit / support forms), or reverse-engineer security components of this service.</li>
                <li>Any abuse or circumvention of the system may result in permanent blocking of access to the service without a refund.</li>
              </ul>
            </Section>

            <Section title="3. Premium Services & Commercial Payment Status">
              <p>Followins offers a free tier (capped at 250 accounts displayed and 250-account PDF export) as well as Premium/Premium+ tiers (unlocking 100% of accounts, full PDF export, and an ad-free experience).</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Payment Status:</strong> While commercial payments are in preview/simulation mode, no real funds are charged. Once commercial payments are officially enabled, transactions are processed through licensed payment gateway providers (such as Midtrans/Xendit).</li>
                <li>All confirmed commercial transactions are final. Please verify that the service works as expected in free mode before making a purchase.</li>
                <li>Premium/Premium+ license access applies according to the chosen package terms starting from successful payment confirmation.</li>
              </ul>
            </Section>

            <Section title="4. Refund Policy">
              <p>For active commercial transactions, due to the nature of this digital product, we <strong className="text-white">DO NOT PROVIDE REFUNDS</strong> once Premium license access is successfully granted. Exceptions may only be granted (at our sole discretion) if a fatal technical error on our end renders the premium service completely unusable for more than 48 hours.</p>
            </Section>

            <Section title="5. Limitation of Liability">
              <p>Followins is not affiliated with, endorsed by, or officially connected to Instagram or Meta Platforms, Inc. We are not responsible for any damages, local device data loss, or suspension of your Instagram account that may occur (since this app works purely passively offline on your ZIP file and never interacts with your Instagram API directly). Furthermore, we are not responsible for how you distribute or use data exported from our application.</p>
            </Section>

            <Section title="6. Changes to Terms">
              <p>We reserve the right to modify or replace these Terms and Conditions at any time. The effective date at the top of this page will be updated with each revision. Your continued use of our service after any modification constitutes your acceptance of the new terms.</p>
            </Section>

            <Section title="7. Contact Us">
              <p>If you have any questions regarding these Terms and Conditions, please contact us via our <EmailSupportLink />.</p>
            </Section>
          </>
        )}
      </div>
    </LegalPageLayout>
  );
}
