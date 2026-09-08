# Product Requirements Document (PRD) - Followins

## 1. Visi Produk
Followins adalah alat analitik Instagram berbasis web yang mengutamakan privasi (*privacy-first*). Berbeda dengan aplikasi analitik tradisional yang meminta *username* dan *password* Instagram, Followins beroperasi 100% di perangkat pengguna (*Client-Side*) dengan membaca file ekstraksi ZIP resmi dari Instagram. Hal ini menjamin keamanan akun pengguna dari risiko peretasan atau pemblokiran sistem.

## 2. Target Pengguna
- **Pengguna Kasual:** Individu yang penasaran siapa yang tidak melakukan *follow-back* (Kutu Loncat).
- **Kreator Konten / Influencer:** Membutuhkan data pertumbuhan (*growth*) dan data loyalitas pengikut untuk meningkatkan *Engagement Rate*.
- **Social Media Manager (Agensi B2B):** Membutuhkan ekspor laporan rapi untuk diserahkan kepada klien.

## 3. Fitur Inti (MVP - Telah Diimplementasikan)

- **Ekstraksi Client-Side (JSZip)**
  - **Konsep:** Pemrosesan, dekompresi, dan pembacaan file ZIP Instagram sepenuhnya dilakukan di memori *browser* menggunakan JavaScript.
  - **Tujuan:** Menjamin privasi absolut pengguna; file data sensitif mereka tidak pernah dikirim, disentuh, atau disimpan oleh server kita.
  - **Logika:** Menggunakan pustaka JSZip untuk memindai struktur JSON di dalam direktori spesifik (seperti folder `connections/`) tanpa bergantung pada server *backend*.

- **Sistem CRM Mini**
  - **Konsep:** Alat manajemen profil mini yang disematkan pada tabel pengguna (*UserTable*).
  - **Tujuan:** Memudahkan pengguna menandai akun-akun tertentu tanpa harus repot mengingatnya di kemudian hari.
  - **Fitur Spesifik:** Kemampuan memberikan *tag* warna/label (Teman, Abaikan, Artis) dan melakukan filter/pencarian massal pada daftar pengikut.

- **Manajemen Multi-Akun (Cross-Account)**
  - **Konsep:** Basis data internal menggunakan *IndexedDB* untuk menyimpan riwayat hasil analisis ZIP di dalam peramban lokal.
  - **Tujuan:** Memungkinkan pengguna (terutama Agensi B2B) beralih antara profil klien A dan klien B secara instan tanpa perlu menunggu waktu lama untuk *upload* ulang ZIP.
  - **Skenario:** Pengguna mengklik *Account Switcher* di pojok atas, dan seluruh *dashboard* langsung berubah mengikuti profil yang dipilih dalam hitungan milidetik.

- **Paywall "Bait" (Umpan Tarik)**
  - **Konsep:** Pemotongan kuota visual data (*slice*) yang diacak pada *browser* pengguna secara *real-time*.
  - **Tujuan:** Membuat pengguna gratisan penasaran untuk membayar fitur Premium.
  - **Logika Hadiah:** Versi gratis hanya membuka gembok untuk 250 akun pertama secara acak. Sisa ribuan akun lainnya dienkripsi dan diubah penampilannya menjadi *Skeleton Dummy Data* buram.

- **Rate Limiting Anti-Spam**
  - **Konsep:** Pembatasan akses *upload* ZIP berdasarkan identitas perangkat (Sidik Jari *Browser*).
  - **Tujuan:** Mencegah eksploitasi oleh bot atau *spammer* yang dapat membebani UI/UX atau API Cloudflare KV kita.
  - **Logika:** Menggunakan *FingerprintJS*, satu ID unik perangkat hanya diberikan jatah batas maksimal 20 kali *upload* per bulan.

- **Dashboard Visual & Filter Rentang Waktu Kustom**
  - **Konsep:** Representasi angka mentah menjadi grafik garis/batang yang interaktif menggunakan Recharts.
  - **Tujuan:** Membantu pengguna visual (seperti kreator konten) memahami tren kenaikan/penurunan *followers* dengan cepat.
  - **Fitur Spesifik:** Dilengkapi fitur geser (*slider/date picker*) untuk membatasi analisis demografi hanya pada bulan-bulan tertentu.

- **Infrastruktur Iklan Pasif (Ad Placements)**
  - **Konsep:** Penyediaan tata letak (*layout*) UI khusus yang didesain estetik (bernama `DummyAd.tsx`) untuk menampung *script* iklan dari Google AdSense/Affiliate.
  - **Tujuan:** Menghasilkan pendapatan pasif dari puluhan ribu pengguna gratisan tanpa merusak pengalaman visual mereka.
  - **Strategi Posisi:** *Sticky Banner* (bawah layar seluler), *In-Feed* (menyelip di antara baris tabel CRM), *Interstitial* (muncul 3 detik saat layar pemrosesan *Loading* ZIP), dan *Sidebar* di mode desktop.

- **Sistem Anti-AdBlocker**
  - **Konsep:** Algoritma pendeteksi ada-tidaknya pemblokir iklan (seperti uBlock atau AdGuard) di *browser* pengguna.
  - **Tujuan:** Mengamankan potensi pendapatan AdSense yang hilang.
  - **Skenario:** Jika terdeteksi, muncul *modal pop-up* ramah yang memohon pengguna menonaktifkan *AdBlocker* mereka di web kita, atau memberikan opsi "Donasi Traktir Kopi" sebagai kompensasi empati.

- **Server-Side Rate Limiting (Cloudflare KV)**
  - **Konsep:** Perlindungan keamanan di lapis terluar jaringan (Jaringan *Edge* Cloudflare).
  - **Tujuan:** Melindungi API verifikasi pembayaran atau data krusial dari serangan *Brute-Force* (tebakan kata sandi berulang).
  - **Logika:** Otomatis menendang/memblokir alamat IP yang mencoba melakukan lebih dari 60 *request* ke API dalam 1 menit.

- **Cloudflare Turnstile (Anti-Bot)**
  - **Konsep:** Sistem verifikasi robot pengganti reCAPTCHA (centang *"I am human"*) yang jauh lebih transparan dan tidak mengganggu.
  - **Tujuan:** Mencegah *script* otomatis masuk ke dalam antrean unggah ZIP.
  - **Skenario:** Ditempatkan tepat pada gerbang tombol unggah *file*. *Turnstile* mengecek perilaku *mouse/touch* pengguna di latar belakang tanpa menyuruh mereka menebak gambar *Trafic Light*.

- **QA Automation & CI/CD Pipeline**
  - **Konsep:** Robot penjaga *codebase* otomatis berbasis GitHub Actions dan skrip *Playwright/Cypress*.
  - **Tujuan:** Menjamin aplikasi bebas dari *bug* patah fatal saat versi baru diluncurkan dan memastikan kunci rahasia (*API Keys*) tidak bocor ke publik.
  - **Skenario:** Setiap kali *developer* mengunggah kode baru, robot *Playwright* akan mensimulasikan diri sebagai pengguna (mengunggah ZIP pura-pura dan mengeklik tombol pembayaran) sebelum mengizinkan aplikasi tayang.

- **Distribusi Multi-Platform (PWA & Android Native)**
  - **Konsep:** Membungkus web React menjadi aplikasi yang mandiri dan bisa diinstal.
  - **Tujuan:** Meningkatkan loyalitas pengguna dan memberikan kebanggaan memiliki "Aplikasi Asli" di HP mereka, bebas biaya pajak *Store*.
  - **Infrastruktur:** Menggunakan *Manifest* dan *Service Worker* untuk PWA (Progressive Web App) agar web bisa diunduh ke layar beranda (Homescreen), dan *Capacitor* untuk kompilasi APK Android ke Google Play.

- **Optimasi Konversi & SEO**
  - **Konsep:** Kode *metadata* di belakang layar (OG Tags, Sitemap dinamis, file `robots.txt`).
  - **Tujuan:** Memenangkan persaingan halaman 1 di Google Search dan membuat tautan yang dibagikan ke WhatsApp memiliki *thumbnail* (gambar mini) premium, meningkatkan rasio klik (*CTR*).

- **In-App Support & Email Routing (Resend)**
  - **Konsep:** Formulir pengaduan `ContactSupportModal` langsung dari dalam *dashboard* web.
  - **Tujuan:** Mencegah pengguna repot-repot keluar dari web untuk membuka aplikasi Gmail/Outlook.
  - **Logika:** Menggunakan API Resend dipadukan dengan Next.js Server Actions untuk merutekan pesan ke *inbox* dukungan (`support@followins.app`).

- **Multi-Tier Pricing UI**
  - **Konsep:** Elemen antarmuka Tabel Harga (*Pricing Section*) yang responsif.
  - **Tujuan:** Mengkomunikasikan nilai plus kepada pengguna agar mereka *upgrade*.
  - **Konten Contoh:** Komparasi fitur *(Gratis, Premium Rp 25.000, Premium+ Rp 50.000)* dengan tombol Call-To-Action (CTA) interaktif.

- **Sistem Monetisasi 2 Pilihan (Premium & Premium+)**
  - **Konsep:** Diferensiasi paket (Tiering). Premium (Rp 25.000) mengunci pengguna hanya di satu *device/username*. Premium+ (Rp 50.000) menggunakan **Kode Lisensi Unik**.
  - **Tujuan:** Menarik dua target pasar: *Influencer* kecil (paket murah) dan Agensi B2B (paket mahal dengan kebebasan multi-device *Cross-Account*).
  - **Logika Anti-Pembajakan (Kriptografi):** Limitasi 1-3 *Device ID* menggunakan Cloudflare KV. Untuk mencegah peretasan *Client-Side* via `Inspect Element`, API tidak hanya memvalidasi kode, tetapi mengembalikan *Decryption Key* rahasia untuk membuka gembok data yang disembunyikan.

- **Performa via Web Worker (JSZip Background Thread)**
  - **Konsep:** Isolasi komputasi RAM berat (*JSZip*) ke inti CPU terpisah (*Web Worker*).
  - **Tujuan:** Mencegah peramban HP kelas menengah mengalami *freeze* (*lag* parah) saat memproses ZIP ukuran 150MB+.
  - **Dampak UX:** *Loading screen* tetap lancar mengalir walau di balik layar pemrosesan sedang sangat agresif.

- **Ekspor Laporan PDF Profesional (White-label)**
  - **Konsep:** *Generator* laporan PDF/CSV dengan opsi unggah kustom logo.
  - **Tujuan:** Alat B2B andalan agar Social Media Manager bisa langsung menyerahkan laporan *Followins* seolah-olah dicetak dari agensi mereka sendiri.

- **Model Bisnis "Jual Putus" (One-Time Audit)**
  - **Konsep:** Pembelian 1 kali transaksi tanpa kewajiban langganan bulanan (*subscription*).
  - **Tujuan:** Menyasar psikologi pengguna Indonesia yang cenderung membenci ikatan tagihan bulanan berulang.


---

## 4. Peta Jalan Pengembangan (Future Roadmap)

> [!NOTE] 
> **Status: Backlog (Direncanakan untuk Iterasi Mendatang)**
> Fitur-fitur dan strategi arsitektur di bawah ini sengaja ditunda (*on-hold*) pada fase MVP saat ini agar kita berfokus mematangkan stabilitas inti.

### 4.1. Analitik Tingkat Lanjut & Manajemen

- **Detektor "Ghost Follower"**
  - **Konsep:** Algoritma persilangan data yang membandingkan daftar pengikut dengan daftar *Likes* dan *Comments* di ekstraksi ZIP.
  - **Tujuan:** Membersihkan "Benalu" (pengikut pasif) yang merusak persentase Engagement Rate akun klien.
  - **Dampak:** Memberikan nilai jual (*value proposition*) sangat tinggi bagi *Influencer* kelas berat.

- **Super Fans Leaderboard**
  - **Konsep:** Tabel papan peringkat Top 10 profil pengikut paling sering memberikan *Likes/Comments*.
  - **Tujuan:** Gamifikasi. Memudahkan klien mengadakan lomba (*Giveaway*) untuk komunitas paling setia.

### 4.2. Monetisasi & Sistem Bisnis

- **Integrasi Payment Gateway Otomatis (QRIS Midtrans/Xendit)**
  - **Konsep:** API penagihan instan tanpa campur tangan staf admin.
  - **Tujuan:** Menghasilkan mesin uang berjalan (Autopilot) 24/7. Transaksi terverifikasi dalam hitungan detik.

### 4.3. Infrastruktur, Keamanan, & Distribusi

- **Otomatisasi Pemasaran Email (Mailing List)**
  - **Konsep:** Pengumpulan *email* untuk *Newsletter* otomatis (Mailchimp/Resend).
  - **Tujuan:** Menjaga loyalitas (*Retention*). Mengingatkan pengguna setiap bulan: "Waktunya mengecek ulang unfollower-mu!".

- **Domain Bootstrapping & Migrasi SEO**
  - **Konsep:** Memulai dari domain murah `.my.id` lalu berekspansi ke domain mahal `.app` saat ROI (*Return of Investment*) sudah positif.
  - **Tujuan:** Pengendalian biaya *startup* di fase awal (Zero-to-One).

### 4.4. Ekspansi Lanjutan (Inkubasi Ide Baru)

- **Fitur "Followins Wrapped" (Viralitas)**
  - **Konsep:** *Generator* gambar vertikal estetik (Instagram Story format) berisikan stiker atau teks *catchy* hasil audit.
  - **Tujuan:** Memicu FOMO (*Fear of Missing Out*) di media sosial.
  - **Konten Contoh:** *"Yey! Cuma ada 3 Kutu Loncat bulan ini! Cek akunmu di Followins.app!"*

- **Strategi Referal (Kode Undangan KV)**
  - **Konsep:** URL unik untuk setiap pengguna. Jika URL diakses 3 pengguna baru, pengundang dapat bulan Premium Gratis.
  - **Tujuan:** Skema *Growth Hacking* yang secara drastis menekan biaya CAC (*Customer Acquisition Cost*).
  - **Logika:** Menggunakan *Cloudflare KV* untuk menghitung (*tally*) jumlah klik setiap URL.

- **Proteksi Keamanan Anti "Zip Bomb" (Auto-Abort)**
  - **Konsep:** Limitator rasio kompresi. Jika file 2MB mekar menjadi 500MB+ di memori, *script* akan menggagalkannya seketika.
  - **Tujuan:** Mencegah serangan DDoS berbasis RAM (Memory Exhaustion) pada perangkat pengguna klien (*hacker* nakal).

- **True Offline Mode (PWA Lanjutan)**
  - **Konsep:** *Caching* agresif seluruh logika aplikasi menggunakan *Service Workers*.
  - **Tujuan:** Membuat aplikasi 100% fungsional saat mode pesawat (luring), menaikkan *Value* dari aplikasi dibanding pesaingnya.
  - **Skenario:** Pengguna memproses ekstrak file ZIP saat sedang berada di pesawat atau saat kuota internetnya habis.

- **Fitur "Time-Machine" (Perbandingan Historis / Diffing)**
  - **Konsep:** Penyimpanan dan komparasi matriks pengikut lintas bulan menggunakan *IndexedDB*.
  - **Tujuan:** Membangun rutinitas retensi pengguna tertinggi (*High Retention*). 
  - **Logika Skenario:** Jika pengguna mengunggah ZIP pada Januari, lalu ZIP baru pada Maret, sistem langsung mencetak hasil selisih secara otomatis: "Siapa yang hilang antara Januari - Maret".

- **Gamifikasi Skor Akun (Account Grade S/A/B/C)**
  - **Konsep:** Algoritma penilai metrik (*Scoring Engine*) berdasarkan rasio *follower/following*, persentase akun pasif, dan usia interaksi.
  - **Tujuan:** Memainkan insting alami manusia yang kompetitif untuk memicu pembagian organik ke *Insta Story*.
  - **Dampak:** Pengguna dengan skor "S-Tier: Selebriti" akan dengan bangga memamerkan lencana/medali tersebut, memicu *traffic* masuk secara eksponensial.

- **Ekspansi Multi-Platform (TikTok & X/Twitter)**
  - **Konsep:** Mendesain *JSZip Parser* menjadi modular sehingga tidak hanya membaca pola JSON Instagram, tapi juga arsip unduhan TikTok dan Twitter.
  - **Tujuan:** Menguasai seluruh segmentasi pasar media sosial dan melipatgandakan *Total Addressable Market* (TAM).
  - **Logika UI:** Komponen grafik, tabel, dan warna akan beradaptasi (misalnya: tema otomatis berubah biru malam jika mendeteksi ZIP Twitter).

- **Secure Share Link (Berbagi *Dashboard* Tanpa Server)**
  - **Konsep:** Kriptografi berbasis URL yang mengubah data *dashboard* menjadi serangkaian *hash code* rahasia di dalam URL (*Client-Side Encryption*).
  - **Tujuan:** Memfasilitasi *Influencer* yang ingin memberikan akses audit laporannya ke pihak Sponsor secara publik dan elegan tanpa menyerahkan file ZIP mentah.
  - **Logika Kriptografi:** Data dipadatkan ke Base64 (contoh: ollowins.app/share#data=XYZ...). *Browser* penerima langsung mendekripsi URL tersebut dan merakit UI secara luring.

- **Smart Auto-Reminder (PWA Local Push Notifications)**
  - **Konsep:** Fitur pewaktuan internal (*CRON job* sisi klien) melalui *Service Worker*.
  - **Tujuan:** Meningkatkan *Monthly Active Users* (MAU) secara signifikan tanpa memerlukan layanan *Push Notification Server* (seperti Firebase) yang mahal.
  - **Skenario:** Sistem otomatis mengirim pemberitahuan HP (*Push Notif*): "Halo! Sudah 30 hari berlalu. Yuk cek siapa yang diam-diam *unfollow* kamu bulan ini!"
