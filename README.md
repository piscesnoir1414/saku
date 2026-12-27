[![Saku — Three groups. One budget. Cash, E-Wallet and Bank.](saku-cover.png)](https://piscesnoir1414.github.io/saku/)

<p align="center">
  <strong><a href="https://piscesnoir1414.github.io/saku/">Buka Saku ↗</a></strong> &nbsp; · &nbsp;
  <a href="#panduan-singkat">Panduan singkat</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="CHANGELOG.md">Changelog · v1.0.0-rc.2</a>
</p>

**Saku** means *pocket* in Indonesian. It’s a personal finance app for tracking rupiah across three groups: **Cash, E-Wallet, and Bank**. Add multiple Indonesian providers or your own accounts, then see balances together or individually. The interface is in Bahasa Indonesia.

Saku works offline after setup and saves your entries on your device. No account or bank connection is required.

## Panduan singkat

**Liquid Glass V2 · Kandidat rilis v1.0.0-rc.2.** Ikon Saku memakai latar biru gelap di kedua tema. Gunakan tombol bulan atau matahari untuk beralih tema, atau pilih mode sistem lewat **Pengaturan → Tampilan & tema**. Simpan backup JSON di luar aplikasi sebelum pengujian. Pastikan saldo dan jumlah catatan sesuai setelah memperbarui Saku. Ikon lama bisa tersimpan sementara di perangkat; jangan hapus data situs untuk memperbaruinya.

Status Stable akan ditetapkan setelah pengujian perangkat fisik dan 7–14 hari pemakaian harian. Jika menempel nominal, gunakan format rupiah Indonesia seperti `Rp 12.500,00`. Saku menerima rupiah bulat dan menolak format yang ambigu.

1. **Buka [Saku](https://piscesnoir1414.github.io/saku/).** Di iPhone, buka lewat Safari, pilih **Bagikan → Tambahkan ke Layar Utama**, lalu buka dari ikon Saku. Cek status offline di **Data & backup**.
2. **Atur akun.** Beranda menampilkan kartu Cash, gabungan E-Wallet, dan gabungan Bank. Ketuk kartu lalu pilih **Tambah akun** untuk menambahkan penyedia. Gunakan **Kelola → Atur saldo awal** untuk mengisi saldo yang sudah dimiliki tanpa mencatat pemasukan.
3. **Catat transaksi.** Pilih **Masuk** saat menerima gaji, **Keluar** saat berbelanja, atau tombol dua panah di tengah untuk tarik tunai, isi ulang, dan transfer antar akun.
4. **Periksa pengeluaran.** Cari, edit, atau hapus catatan di **Riwayat**. Buka **Laporan → Rekap bulanan** untuk melihat satu bulan penuh atau **Analisis** untuk membandingkan beberapa bulan.

**Menggunakan Saku versi lama?** Cash dan GoPay tetap tersedia. Saku menawarkan pemetaan saldo Bank lama ke satu atau beberapa rekening. Pastikan jumlah alokasi sama dengan saldo yang ditampilkan. Riwayat tetap berada di akun Bank lama yang diarsipkan, sementara rekening baru menerima alokasi tanpa pemasukan atau pengeluaran baru. Pilih **Lewati untuk sekarang** untuk melanjutkan nanti lewat Pengaturan.

Di HP, tombol **+** berada di tengah navigasi bawah. Ketuk roda gigi di kanan atas untuk membuka **Pengaturan → Data & backup**.

**Contoh isi saldo e-wallet:** kamu memindahkan Rp100.000 dari BCA Gaji ke GoPay dengan biaya admin Rp1.000. Pilih **Pindah uang**, isi nominal Rp100.000 dan biaya Rp1.000. Saldo BCA berkurang Rp101.000, GoPay bertambah Rp100.000, dan hanya Rp1.000 yang masuk pengeluaran.

**Koreksi saldo** lewat **Kelola akun → Sesuaikan saldo**, lalu isi nominal sebenarnya. Saku mencatat selisih di Riwayat tanpa memengaruhi laporan pemasukan, pengeluaran, atau anggaran. Jika saldo berubah saat formulir terbuka, buka ulang formulir untuk memeriksa selisih terbaru.

**Detail akun.** Ketuk kartu dompet, lalu **Detail** untuk melihat saldo, arus bulan ini, dan riwayat. Kamu bisa mengganti nama dan penyedia Bank atau E-Wallet. Tombol **Naik** dan **Turun** mengatur urutan dalam kelompok. Jika saldo akan menjadi negatif, periksa nominal, biaya dan akun sebelum menekan **Tetap catat**.

**Riwayat** menampilkan 50 catatan per langkah. Ringkasannya mencakup semua hasil filter. Jika tab lain mengubah catatan yang sama, buka ulang catatan sebelum mengedit. Untuk membatalkan penghapusan satu catatan, ketuk **Urungkan** dalam 12 detik sebelum membuat perubahan lain. Jadwal yang sudah diproses tetap pada tanggal berikutnya.

**Arsipkan** akun E-Wallet atau Bank saat saldonya tepat Rp0. Akun langsung hilang dari daftar aktif dan riwayatnya tetap tersimpan. Untuk menampilkannya kembali, buka **Pengaturan → Akun diarsipkan → Pulihkan**. Lanjutkan jadwal terkait secara manual di Rencana.

> [!IMPORTANT]
> **Simpan backup secara berkala.** Pilih **Data & backup → Unduh backup** sebelum berganti perangkat, browser, atau menghapus data situs. Periksa file JSON di folder unduhan atau Files, lalu ketuk **Sudah tersimpan**.

## Data & backup

**Salah impor?** Buka **Salinan lokal**, periksa waktu dan saldo, lalu pilih **Pulihkan salinan**. Saku menyimpan satu kondisi sebelum impor CSV, pemulihan JSON, pemulihan lokal atau penghapusan duplikat. Pemulihan mengganti seluruh data, termasuk profil dan catatan yang dibuat sesudah waktu tersebut. Unduh backup terbaru dulu bila perlu. Salinan lokal ikut hilang jika data situs dihapus.

**Jika data gagal dibaca**, jangan hapus data situs. Tutup semua tab Saku, periksa ruang kosong, lalu buka lagi di browser dan perangkat yang sama. Jika tersedia, unduh salinan lokal dari pesan kesalahan. Untuk mencoba pemulihan tanpa mengubah data asli, gunakan profil browser lain dan periksa saldo dari file JSON sebelum melanjutkan. Tanpa salinan yang dapat dibaca atau backup eksternal, data lokal yang hilang tidak dapat diambil dari server.

Di [Data & backup](https://piscesnoir1414.github.io/saku/#data), lihat waktu backup terakhir dan jumlah perubahan. Pengingat muncul di Beranda bila ada perubahan dan sudah tujuh hari sejak backup terakhir atau perubahan pertama. Kamu bisa menundanya sampai besok atau mematikannya.

**Pindah perangkat?** Pilih **Pulihkan backup → Ganti seluruh data** untuk menyertakan akun, saldo awal, transaksi, target, jadwal dan profil. Bandingkan saldo sebelum menyetujui penggantian. Untuk mengambil transaksi saja, pilih **Gabungkan transaksi** atau **Pilih transaksi tertentu**. Akun yang belum ada dan saldo awalnya ikut dipulihkan; saldo, target, jadwal dan profil perangkat yang sudah ada tetap dipakai. File yang memuat profil juga bisa memulihkan profil dan preferensi saja.

**Excel atau Sheets.** Simpan satu lembar sebagai CSV UTF-8 dengan pemisah koma atau titik koma. Pilih **Impor CSV** dan cocokkan tanggal, jenis, nominal serta akun. Pemasukan memerlukan sumber, pengeluaran memerlukan kategori, dan transfer memerlukan tujuan. Periksa format angka dan tanggal pada contoh baris. Ekspor transaksi memuat satu baris per transaksi, termasuk transfer, biaya admin, dan penyesuaian saldo. CSV ringkasan dari Laporan hanya untuk analisis.

**Akun dengan nama mirip.** Jika satu nama cocok dengan beberapa akun, pilih akun asal dan tujuan berdasarkan penyedia dan ID. Pilihan berlaku untuk semua baris dengan nama yang sama di kolom itu. Jika baris-baris tersebut merujuk ke akun berbeda, perbaiki CSV terlebih dahulu.

**Penyesuaian saldo di CSV.** Isi kedua kolom **Nominal** dan **Perubahan saldo**. Misalnya, untuk mengurangi saldo Rp500, isi `500` dan `-500`. Untuk menambah Rp500, isi `500` dan `+500` atau `500` dan `500`. Saku menandai baris yang belum lengkap agar bisa diperbaiki sebelum diimpor.

**Ukuran file.** Batas impor adalah 128 MB untuk backup JSON dan 25 MB untuk CSV, hingga 50.000 transaksi.

**Duplikat.** ID yang sama dengan isi sama dilewati. Tinjau transaksi mirip dan konflik sebelum mengimpor. Saat mencatat manual, Saku mengingatkan jika ada catatan serupa dalam lima menit terakhir. Pilih **Periksa transaksi duplikat** untuk meninjau seluruh riwayat. Centang hanya transaksi yang ingin dihapus dan periksa perubahan saldo sebelum menyetujui.

## Personalisasi

Ketuk avatar di **Beranda** atau buka [Pengaturan](https://piscesnoir1414.github.io/saku/#pengaturan). Isi nama panggilan jika ingin disapa dengan nama. Pilih avatar maskot, inisial, atau foto dari galeri. Foto dipotong persegi dan diperkecil menjadi 256 × 256 piksel di perangkat.

Pilih warna aksen, mode tampilan, animasi, dan ekspresi maskot. Di **Sesuaikan Beranda**, geser pegangan atau gunakan panah untuk mengurutkan bagian. Centang bagian yang ingin ditampilkan. Sapaan dan saldo selalu terlihat. Catatan terakhir menampilkan hingga lima transaksi.

Di **Preferensi transaksi**, pilih akun utama, jenis transaksi tombol **+**, dan tampilan nominal saat membuka aplikasi. Backup JSON menyertakan profil, foto avatar, pengaturan, akun, dan saldo. File lama tanpa profil mempertahankan preferensi perangkat saat dipulihkan.

## Laporan lanjutan

Buka [Laporan → Analisis](https://piscesnoir1414.github.io/saku/#laporan). Pilih 30 hari, 3 bulan, 6 bulan, 12 bulan, tahun ini atau tanggal sendiri. Pilihan beberapa bulan dimulai tanggal 1 bulan pertama dan berakhir hari ini. Saring menurut Cash, semua E-Wallet, semua Bank, atau satu akun. Ketuk batang grafik untuk membaca angkanya. Ketuk kategori untuk melihat transaksi yang membentuk totalnya. Rekap Bulanan dan Saku Insight menyediakan filter akun yang sama.

Arus kas bersih adalah pemasukan dikurangi seluruh pengeluaran, termasuk tabungan dan biaya admin. Nominal transfer antar dompet dan saldo awal dikecualikan. Perbandingan memakai jumlah hari yang sama tepat sebelum periode pilihan. Belanja harian mengecualikan tabungan dan dibagi semua hari dalam periode itu. Rasio tabungan adalah persentase pemasukan yang dicatat sebagai tabungan atau investasi.

Saat nominal terlihat, **CSV** mengunduh ringkasan sesuai rentang grafik. Gunakan backup JSON di **Data & backup** untuk memulihkan data lengkap.

## Saku Insight

Di **Beranda**, geser kartu Saku Insight untuk membaca hingga tiga pesan. Ketuk **Lihat detail** untuk melihat rata-rata harian, kategori belanja terbesar, perbandingan dengan bulan lalu, dan progres anggaran.

Saku calculates these insights on your device. Daily spending includes needs, wants, and transfer fees. Savings and investments count toward your savings allocation. Monthly reports still show all recorded expenses.

The forecast appears after you record spending on seven different dates this month. It uses all elapsed calendar days, including days without spending. The comparison uses the same date range in both months and requires spending in each period.

## How the budget works

Cash, e-wallet, and bank accounts tell you **where the money is**. The 50/30/20 budget tells you **what it’s for**. Each new income entry adds to three spending limits. Balance adjustments update an account without changing income, expenses, or budget allocations. For example, a salary of Rp5.000.000 adds:

| Budget | Share | Allocation |
| :--- | ---: | ---: |
| Needs · Kebutuhan pokok | 50% | Rp2.500.000 |
| Wants · Keinginan | 30% | Rp1.500.000 |
| Savings & investments · Tabungan & investasi | 20% | Rp1.000.000 |

**The budget carries over from month to month.** Opening balances and transfers between wallets don’t increase your budget. Transfer fees count toward needs. Record a savings expense when money leaves the tracked wallets, such as when you buy gold.

Monthly reports follow transaction dates. The category chart covers the whole selected month. For the current month, the comparison chart uses the same number of days in both months, so you can compare spending so far with the previous month.

## Target tabungan & transaksi rutin

Di **Rencana → Target tabungan**, buat target dengan nominal dan tenggat opsional. Tautkan catatan Tabungan & investasi yang sudah ada melalui Edit di Riwayat, atau pilih target ketika mencatat setoran baru. Progres mengambil jumlah transaksi yang ditautkan—bukan saldo dompet atau angka 20%—jadi setiap setoran hanya dihitung sekali. Kamu bisa melihat saran setoran per bulan dan estimasi waktu berdasarkan riwayat menabung. Mengedit atau menghapus setoran memperbarui progres; menghapus target hanya melepas tautan.

Di **Rencana → Transaksi rutin**, simpan pemasukan, pengeluaran, atau pindah uang berulang. Saku menampilkan satu pengingat yang jatuh tempo atau tanggal berikutnya. Konfirmasi mencatat satu transaksi; lewati, jeda, atau hapus jadwal tidak mengubah saldo. Bila jadwal terlewat saat aplikasi tidak dibuka, proses tanggalnya satu per satu. Tanggal 29–31 dijaga saat bulan lebih pendek, lalu kembali ke tanggal asal pada bulan berikutnya.

Both features run on-device. Saku never records recurring transactions automatically. Backup version 4 includes wallets, goals, and schedules; existing version 1–3 backups remain supported.

## Privacy and offline use

- **Local records.** Transactions stay in your browser’s IndexedDB. Saku doesn’t sync between devices, access your accounts, or move money.
- **Hidden amounts.** The eye button masks amounts in the overview, history, reports, and plans. Forms and JSON backups still show the original values. Keep backup files private.
- **Offline access.** A service worker caches the app after the first online visit. To pick up an update, open Saku online, close all Saku windows and tabs, then reopen it. Check the version in **Pengaturan → Tentang Saku**.

## Run locally

Saku uses HTML, CSS, and vanilla JavaScript. With Git and Python 3 installed, serve the repository directly:

```sh
git clone https://github.com/piscesnoir1414/saku.git
cd saku
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). This local copy has its own storage, separate from the [GitHub Pages app](https://piscesnoir1414.github.io/saku/).

The [interface](app.js), [budget calculations](domain.js), [local storage](storage.js), and [offline cache](sw.js) run entirely in the browser. There’s no build step.

## Why I built Saku

I wanted a simple way to track everyday spending across cash, e-wallets, and bank accounts without counting a top-up as new income. I came up with the idea, defined the features, and guided the design. I used AI for the full technical implementation, including the interface, code, and testing.
