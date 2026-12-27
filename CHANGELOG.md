# Riwayat versi Saku

## 1.0.0-rc.2 — 28 Desember 2026 · Kandidat rilis

- Dialog membaca ukuran layar setelah tata letak diperbarui. Ini mencegah kolom Nominal dan Nama keluar dari area ketuk ketika tinggi layar berubah di WebKit.
- Perbaikan nominal rupiah, data IndexedDB, dan backup versi 4 tetap berlaku. Pengujian ponsel fisik dan pemakaian harian masih diperlukan untuk Stable.

## 1.0.0-rc.1 — 28 Desember 2026 · Kandidat rilis

- Formulir menerima nominal rupiah bulat seperti `12500`, `12.500`, dan `Rp 12.500,00` tanpa mengubah nilainya. Format ambigu, pecahan selain nol, dan tanda minus di luar penyesuaian saldo ditolak dengan pesan di kolom terkait.
- Kolom nominal wajib menolak isian yang hanya berisi spasi. Untuk menyesuaikan saldo menjadi nol, isi `0`.
- Pengujian tambahan mencakup nominal setelah dibuka ulang, unduhan dan pemulihan backup JSON di profil terpisah, serta pembaruan aplikasi offline. Format IndexedDB dan backup tetap versi 4.
- v1.0.0 Stable menunggu hasil uji perangkat fisik dan 7–14 hari pemakaian harian tanpa masalah kritis pada data atau saldo.

## 0.10.3 — 27 Desember 2026 · Kandidat rilis

- Kolom Nominal dan Nama tetap bisa diketuk ketika ruang formulir menyempit. Tombol Simpan mengikuti akhir formulir dan dialog menyesuaikan ruang yang tersedia ketika keyboard terbuka.
- Formulir transaksi dan target menunggu pengguna memilih kolom sebelum memunculkan keyboard. Format data dan backup tetap versi 4.

## 0.10.2 — 27 Desember 2026 · Kandidat rilis

- Saat Saku dibuka dari Layar Utama iPhone, latar dapat menyambung hingga ke balik jam, sinyal dan baterai. Sapaan, tombol dan formulir tetap di bawah bilah status. Tampilan di tab Safari mengikuti pengaturan browser.

## 0.10.1 — 27 Desember 2026 · Kandidat rilis

- “Rp” tetap satu baris dan sejajar dengan angka pada kolom nominal transaksi dan target tabungan, termasuk di layar kecil.

## 0.10.0 — 27 Desember 2026 · Liquid Glass V2 · Kandidat rilis

- Ikon Saku biru gelap dengan kantong mint dan koin emas untuk aplikasi, layar utama, dan tab browser. Tema aplikasi tetap bisa mengikuti perangkat.
- Saldo di tengah, tombol Masuk, Pindah uang dan Keluar, serta tiga kartu dompet. Susunan bawaan mendahulukan dompet dan transaksi terakhir. Buka **Kelola → Atur saldo awal** untuk mengisi saldo yang sudah dimiliki.
- Ketuk bulan atau matahari untuk mengganti tema. Ketuk atau geser navigasi bawah untuk berpindah halaman. Preferensi tombol +, profil, bagian Beranda yang disembunyikan dan susunan khusus tetap berlaku.
- Format penyimpanan dan backup tetap versi 4. Pembaruan tampilan tidak memerlukan impor ulang. Buka dengan internet dan tutup semua jendela Saku setelah pembaruan terunduh, lalu buka kembali. Jangan hapus data situs untuk menyegarkan ikon.

## 0.9.9 — 27 Desember 2026 · Kandidat rilis

- Versi uji sebelum v1.0.0. Format backup dan penyimpanan tetap versi 4. Backup JSON versi 1–3 masih didukung.
- Periksa **Data & backup → Informasi penyimpanan** dan simpan backup JSON sebelum menguji di perangkat harian.
- Nominal yang terlalu panjang ditolak tanpa memotong angka. Pemetaan CSV memeriksa revisi sebelum membuka pratinjau. Saldo awal dan penyesuaian memakai label pembeda akun.

## 0.9.8 — 27 Desember 2026 · Formulir dan aksesibilitas

- Jika formulir sudah diubah, tombol tutup dan Escape meminta konfirmasi. Input saldo sebenarnya menyediakan tombol untuk mengganti tanda nominal.
- Tombol simpan tetap terjangkau saat menggulir. Tombol kecil, fokus keyboard, dan tampilan nominal panjang diperbaiki untuk layar sempit.
- Impor menampilkan status saat membaca file. Perubahan preferensi dari tab lain diperiksa sebelum disimpan.

## 0.9.7 — 27 Desember 2026 · Pemulihan lokal

- Data & backup → Salinan lokal menyimpan satu kondisi sebelum impor, pemulihan, atau penghapusan duplikat. Salinan dan data baru disimpan bersamaan. Jika gagal, keduanya tetap seperti sebelumnya.
- Informasi penyimpanan menampilkan estimasi kuota situs dan status penyimpanan persisten jika tersedia. Peringatan muncul mulai 90% pemakaian kuota.
- Jika pemeriksaan data saat membuka Saku gagal, aplikasi menampilkan panduan dan menawarkan unduhan salinan lokal yang masih bisa dibaca.

## 0.9.6 — 27 Desember 2026 · Detail akun

- Buka Detail untuk melihat saldo, arus bulan ini, dan Riwayat akun. Nama, penyedia, dan urutan Bank atau E-Wallet dapat diubah tanpa mengganti ID akun.
- Nama yang serupa dibedakan dengan penyedia atau akhiran ID. Saku mengingatkan jika pencatatan membuat saldo negatif atau semakin negatif.
- Konfirmasi arsip menjelaskan bahwa jadwal terkait akan dijeda.

## 0.9.5 — 27 Desember 2026 · Riwayat bertahap

- Riwayat memuat 50 catatan per langkah. Ringkasan tetap menghitung semua hasil pencarian dan filter.
- Urutan dan teks pencarian digunakan kembali selama data sama. Daftar dilepas saat meninggalkan Riwayat.

## 0.9.4 — 27 Desember 2026 · Konflik transaksi

- Edit dan hapus memeriksa isi catatan saat formulir atau konfirmasi dibuka. Perubahan dari tab lain tetap tersimpan.
- Ketuk **Urungkan** dalam 12 detik setelah menghapus satu transaksi, sebelum ada perubahan data lain. Jadwal rutin tetap pada tanggal berikutnya.
- Penyimpanan berulang dan transaksi serupa yang masuk bersamaan diperiksa kembali sebelum ditulis.

## 0.9.3 — 27 Desember 2026 · Saldo, riwayat transfer, dan backup

- Riwayat tetap menampilkan transfer masuk. Hanya akun pengirim yang menanggung biaya admin di ringkasan dan filter Kebutuhan pokok. Penyesuaian saldo kini menampilkan nama akun.
- Jika saldo akun berubah selama pengisian penyesuaian, Saku meminta kamu memeriksa ulang selisihnya. Formulir saldo awal juga mendeteksi perubahan data di tab lain.
- Impor CSV menandai penyesuaian dengan kolom Perubahan saldo kosong atau terlewat. Untuk nominal 500, gunakan -500 untuk pengurangan dan 500 atau +500 untuk penambahan.
- Pemulihan backup JSON menerima file hingga 128 MB agar riwayat panjang dengan banyak teks bisa dipulihkan. Batas CSV tetap 25 MB. Format backup tetap versi 4.
- Saat memasang pembaruan, Saku mengunduh ulang berkas aplikasi agar cache offline versi baru tidak terisi berkas lama dari browser.

## 0.9.2 — 27 Desember 2026 · Pencocokan akun CSV

- Ekspor CSV menambahkan penyedia dan ID bila nama akun sulit dibedakan, termasuk perbedaan huruf besar, spasi, dan nama yang sama dengan ID akun lain.
- Saat impor CSV, pilih akun asal dan tujuan jika ada beberapa kecocokan. Pratinjau dan perbandingan saldo menampilkan identitas akun yang lebih lengkap.
- Baris penyesuaian saldo ditandai untuk diperbaiki jika nilai absolut perubahan saldo berbeda dari nominal.
- Deskripsi instalasi mencakup beberapa akun. Ikon memakai jalur yang sama dengan cache offline. Format backup tetap versi 4.

## 0.9.1 — 15 Desember 2026 · Daftar akun aktif

- Daftar Bank dan E-Wallet hanya menampilkan akun aktif. Bank lama yang sudah diarsipkan saat migrasi otomatis tersembunyi.
- Buka **Pengaturan → Akun diarsipkan** untuk memulihkan akun. Saldo dan riwayat transaksi tetap tersimpan.

## 0.9.0 — 14 Desember 2026 · Multi-Wallet

- Beranda merangkum saldo dalam tiga kartu tetap: Cash, seluruh E-Wallet, dan seluruh Bank. Buka rincian untuk mengelola beberapa akun, termasuk lebih dari satu rekening dari penyedia yang sama.
- Tambahkan DANA, GoPay, ShopeePay, OVO, LinkAja, BCA, BRI, Mandiri, BNI, BSI, CIMB Niaga, SeaBank, Bank Jago, blu, Superbank, atau penyedia Lainnya. Logo penyedia disimpan bersama aplikasi dan tersedia offline.
- Saldo dapat disesuaikan dari saldo tercatat ke saldo sebenarnya. Selisih masuk Riwayat sebagai Penyesuaian saldo dan tidak mengubah pemasukan, pengeluaran, atau anggaran 50/30/20.
- E-Wallet dan rekening Bank bisa diarsipkan saat saldo tepat Rp0. Catatan terkait tetap ada; akun dapat dipulihkan kembali.
- Data lama menawarkan migrasi saldo Bank terpandu ke satu atau beberapa rekening. Total alokasi harus sama dengan saldo lama. Riwayat tetap berada di akun Bank lama yang diarsipkan pada saldo Rp0; rekening baru menerima alokasi melalui Penyesuaian saldo tanpa mencatat pemasukan atau pengeluaran baru. Jadwal dan dompet utama yang masih memakai Bank lama diarahkan ke rekening pertama; migrasi bisa dilanjutkan nanti lewat Pengaturan.
- Analisis, Rekap Bulanan, dan Insight mendukung filter seluruh kelompok maupun akun tertentu. Ringkasan keseluruhan tetap tersedia.
- Penyimpanan dan backup naik ke skema/format versi 4. Backup v1–v3 tetap didukung. CSV memuat akun dinamis dan penyesuaian saldo.

## 0.8.0 — 13 Desember 2026 · Data & backup

- Pengingat di Beranda setiap tujuh hari jika ada perubahan, aktif secara bawaan. Bisa ditunda hingga besok atau dimatikan di Pengaturan → Data & backup. Konfirmasikan penyimpanan file JSON setelah mengunduhnya.
- Pratinjau JSON membandingkan data perangkat, isi file dan hasil pemulihan. Gabungkan transaksi, pilih sebagian, ganti seluruh data atau pulihkan profil saja. Saku menerima backup versi 1–3.
- Ekspor transaksi dengan filter, unduh templat, atau impor CSV dari Excel dan Sheets. Cocokkan kolom dan periksa baris bermasalah sebelum menyimpan.
- Pemeriksaan duplikat saat impor, peringatan transaksi manual serupa dalam lima menit, dan pemindaian riwayat dengan penghapusan pilihan setelah konfirmasi.
- Lihat perkiraan ukuran data lokal. Jika data berubah selama pratinjau, Saku meminta pratinjau baru sebelum menyimpan.

## 0.7.0 — 13 Desember 2026 · Personalisasi

- Ketuk avatar di Beranda untuk mengganti nama panggilan, memilih satu dari empat maskot, memakai inisial, atau memilih foto. Sapaan selalu aktif dan mengikuti jam perangkat.
- Ikon roda gigi membuka Pengaturan. Pilih enam warna aksen, mode terang, gelap atau sistem, serta tingkat animasi. Maskot di Beranda bisa dinamis, statis, atau disembunyikan.
- Geser bagian Beranda atau gunakan panah untuk mengubah urutan. Centang bagian yang ingin terlihat. Saldo dan sapaan selalu di atas. Catatan terakhir tetap memuat maksimal lima transaksi.
- Tentukan dompet, jenis transaksi tombol + dan tampilan nominal saat membuka aplikasi. Pengaturan juga menyediakan akses ke saldo awal, status offline, dan Data & backup.
- Backup versi 3 menyertakan profil, foto yang diperkecil di perangkat, dan preferensi. Pemulihan file lama tanpa profil mempertahankan preferensi saat ini. Backup versi 1 dan 2 tetap didukung.

## 0.6.0 — 13 Desember 2026 · Laporan lanjutan

- Di HP, lima tombol bawah menempatkan **+** di tengah Beranda, Riwayat, Laporan, dan Rencana. **Data & backup** ada di kanan atas.
- **Laporan → Analisis** menampilkan arus kas bersih, tren pemasukan dan pengeluaran, belanja per hari serta rasio tabungan. Pilih 30 hari, 3 bulan, 6 bulan, 12 bulan, tahun berjalan atau rentang tanggal sendiri. Perbandingan memakai jumlah hari yang sama tepat sebelum rentang pilihan.
- Saring per dompet, ketuk batang untuk membaca angkanya atau pilih kategori untuk menelusuri transaksi. Hanya biaya admin dari dompet asal yang masuk pengeluaran saat pindah uang.
- Unduh ringkasan per rentang grafik dalam CSV saat nominal terlihat. Rekap bulanan dan tautan `#rekap` tetap tersedia. Penyimpanan lokal dan backup tetap versi 3.

## 0.5.0 — 13 Desember 2026 · Target tabungan & transaksi rutin

- **Target tabungan:** buat beberapa target dengan ikon, warna, nominal, dan tenggat opsional. Progres hanya menghitung transaksi pengeluaran Tabungan & investasi yang ditautkan; mengedit atau menghapus transaksi menghitung ulang progres. Total transaksi tetap dihitung sekali di saldo dan anggaran 50/30/20.
- Lihat saran setoran bulanan, perkiraan waktu target tercapai setelah ada riwayat menabung yang cukup, dan notifikasi ketika target selesai. Setoran lama dapat ditautkan lewat Edit di Riwayat. Target bisa dihapus tanpa menghapus transaksi; tautan riwayatnya dilepas.
- **Transaksi rutin:** simpan pemasukan, pengeluaran, atau pindah uang pada jadwal harian, mingguan, bulanan, atau tahunan. Jadwal lokal adalah pengingat, bukan transaksi. Konfirmasi mencatat satu kejadian; melewati, menjeda, atau menghapus jadwal tidak mengubah saldo.
- Jadwal yang terlambat diproses satu tanggal setiap kali dikonfirmasi atau dilewati. Hari bulanan dipertahankan saat melewati bulan pendek; pengulangan tahunan mengikuti hari dan bulan asal termasuk 29 Februari. Tidak ada pengisian otomatis atau pencatatan tanpa persetujuan.
- Data IndexedDB dimigrasikan ke skema 3 tanpa menghapus catatan. Backup versi 3 mencakup target dan jadwal; versi 1 dan 2 tetap didukung. Perubahan tersimpan atomik antar tab dan jadwal jatuh tempo yang sudah diproses tidak dapat dikonfirmasi dua kali.
- Navigasi Rencana ditambahkan pada HP dan desktop. Progres, saran, dan nominal jadwal mengikuti penyamaran nominal; semua catatan tetap tersimpan lokal dan dapat dipakai offline.

## 0.3.0 — 13 Desember 2026

- Saku Insight menampilkan hingga tiga pesan prioritas di Ringkasan. Geser kartu atau gunakan panah, lalu pilih **Lihat detail** untuk membuka seluruh analisis.
- Belanja harian mencakup kebutuhan, keinginan, dan biaya admin. Analisis menampilkan kategori terbesar, rata-rata per hari, dan perbandingan tanggal setara dengan bulan lalu. Estimasi akhir bulan muncul setelah ada belanja di tujuh tanggal berbeda bulan ini.
- Peringatan anggaran kumulatif dimulai pada 70% dan meningkat pada 85%, 100%, serta saat anggaran terlampaui. Tabungan dan investasi dihitung sebagai pencapaian.
- Perhitungan berlangsung di perangkat, mengikuti penyamaran nominal dan tema perangkat, serta bisa digunakan offline. Format backup tetap versi 2.

## 0.2.0 — 13 Desember 2026

- Ringkasan baru dengan ilustrasi Saku, saldo dan arus uang dalam satu kartu, serta akses cepat untuk pemasukan, pengeluaran, dan pindah uang.
- Tombol tambah di tengah navigasi HP, animasi yang mengikuti pengaturan pengurangan gerakan, dan tema gelap otomatis.
- Ikon mata menyamarkan nominal di Ringkasan, Riwayat, dan Rekap. Pilihan diingat di browser. Formulir dan backup tetap berisi nilai asli.
- Grafik kategori interaktif dan grafik perbandingan pengeluaran. Untuk bulan berjalan, grafik membandingkan tanggal yang sama sampai hari terakhir yang tersedia di kedua bulan. Kartu total tetap mencakup seluruh catatan bulan terpilih.
- Saldo, anggaran kumulatif 50/30/20, dan format backup versi 2 dipertahankan.

## 0.1.2 — 12 Desember 2026

- Pilihan bulan dan tahun rekap dipisah; tombol navigasi berada di baris tersendiri pada layar kecil agar tidak bertumpuk di iPhone.
- Nomor aplikasi disesuaikan menjadi 0.1.2 atas permintaan pemilik, menggantikan penomoran 1.2.0 yang sebelumnya dipublikasikan untuk fitur rekap. Nomor versi historis di bawah tetap mengikuti rilis saat itu.
- Rekap Bulanan dengan pilihan bulan, total pemasukan/pengeluaran, selisih, perbandingan bulan sebelumnya, kelompok pengeluaran, dan transaksi.
- Perubahan transaksi dan backup langsung tercermin dalam rekap; saldo awal dan nominal pindah uang dikecualikan, biaya admin dihitung sebagai pengeluaran.
- Nominal pada kartu diukur bersama dan diperkecil secara proporsional; kartu beralih ke satu kolom jika ruang dua kolom tidak cukup.
- Versi data dan format backup tetap 2; anggaran kumulatif 50/30/20 tidak direset setiap bulan.

## 1.1.1 — 11 Desember 2026

- Ikon baru dari gambar pilihan pemilik: huruf S, kantong tersenyum, dan koin.
- Margin putih serta bayangan luar dipangkas; latar hijau memenuhi bidang ikon agar sesuai dengan potongan layar utama.
- Ikon PNG 180, 192, dan 512 piksel; favicon PNG 32/48 piksel dari gambar asli yang sama, dengan SVG yang juga memuat gambar asli.
- Logo di sidebar dan header mobile memakai gambar yang sama dengan ikon layar utama.
- Cache offline diperbarui; format penyimpanan dan backup tetap versi 2.

## 1.1.0 — 11 Desember 2026

- Tiga dompet tetap: Cash, GoPay, dan Bank, dengan total saldo gabungan.
- Pilihan dompet pada pemasukan dan pengeluaran, mengingat pilihan terakhir.
- Saldo awal per dompet, terpisah dari pemasukan dan anggaran 50/30/20.
- Pindah uang antar dompet, termasuk biaya admin dari dompet asal yang masuk kebutuhan pokok.
- Edit, hapus, pencarian, dan filter riwayat mendukung dompet dan perpindahan uang.
- Backup format 2 mencakup saldo awal, dompet, dan perpindahan uang; impor format 1 tetap didukung.
- Catatan lama sementara masuk Cash dengan pemberitahuan untuk meninjau dompet. Nominal dan anggaran lama dipertahankan.
- Versi aplikasi terlihat di Ringkasan serta Data & backup. Cache offline diperbarui tanpa menghapus transaksi.

## 1.0.0

- Pencatatan pemasukan dan pengeluaran, anggaran kumulatif 50/30/20, riwayat, backup JSON, dan penggunaan offline.

Nomor rilis mengikuti `MAJOR.MINOR.PATCH`: perbaikan kecil menaikkan PATCH;
tambahan fitur yang kompatibel menaikkan MINOR; perubahan besar yang memerlukan
penyesuaian pengguna menaikkan MAJOR. Versi format backup terpisah dari versi aplikasi.
