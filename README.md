[![Saku — Three wallets. One budget. Cash, GoPay and Bank.](saku-cover.png)](https://piscesnoir1414.github.io/saku/)

<p align="center">
  <strong><a href="https://piscesnoir1414.github.io/saku/">Buka Saku ↗</a></strong> &nbsp; · &nbsp;
  <a href="#panduan-singkat">Panduan singkat</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a> &nbsp; · &nbsp;
  <a href="CHANGELOG.md">Changelog · v0.8.0</a>
</p>

**Saku** means *pocket* in Indonesian. It’s a personal finance app for tracking rupiah across **Cash, GoPay, and Bank**. See what you have in each wallet and how much you can still spend across all three. The interface is in Bahasa Indonesia.

Saku works offline after setup and saves your entries on your device. No account or bank connection is required.

## Panduan singkat

1. **Buka [Saku](https://piscesnoir1414.github.io/saku/).** Di iPhone, buka lewat Safari, pilih **Bagikan → Tambahkan ke Layar Utama**, lalu buka dari ikon Saku. Cek status offline di **Data & backup**.
2. **Isi saldo awal.** Di **Beranda → Atur saldo awal**, masukkan uang yang sudah ada di tiap dompet. Jangan catat lagi sebagai pemasukan.
3. **Catat transaksi.** Pilih **Pemasukan** saat menerima gaji, **Pengeluaran** saat berbelanja, atau **Pindah uang** untuk tarik tunai dan isi saldo GoPay.
4. **Periksa pengeluaran.** Cari, edit, atau hapus catatan di **Riwayat**. Buka **Laporan → Rekap bulanan** untuk melihat satu bulan penuh atau **Analisis** untuk membandingkan beberapa bulan.

Di HP, tombol **+** berada di tengah navigasi bawah. Ketuk roda gigi di kanan atas untuk membuka **Pengaturan → Data & backup**.

**Contoh isi saldo GoPay:** kamu memindahkan Rp100.000 dari Bank ke GoPay dengan biaya admin Rp1.000. Pilih **Pindah uang**, isi nominal Rp100.000 dan biaya Rp1.000. Saldo Bank berkurang Rp101.000, GoPay bertambah Rp100.000, dan hanya Rp1.000 yang masuk pengeluaran.

> [!IMPORTANT]
> **Simpan backup secara berkala.** Pilih **Data & backup → Unduh backup** sebelum berganti perangkat, browser, atau menghapus data situs. Periksa file JSON di folder unduhan atau Files, lalu ketuk **Sudah tersimpan**.

## Data & backup

Di [Data & backup](https://piscesnoir1414.github.io/saku/#data), lihat waktu backup terakhir dan jumlah perubahan. Pengingat muncul di Beranda bila ada perubahan dan sudah tujuh hari sejak backup terakhir atau perubahan pertama. Kamu bisa menundanya sampai besok atau mematikannya.

**Pindah perangkat?** Pilih **Pulihkan backup → Ganti seluruh data** untuk menyertakan saldo awal, transaksi, target, jadwal dan profil. Bandingkan saldo sebelum menyetujui penggantian. Untuk mengambil transaksi saja, pilih **Gabungkan transaksi** atau **Pilih transaksi tertentu**. Kedua pilihan mempertahankan saldo awal, target, jadwal dan profil perangkat. File yang memuat profil juga bisa memulihkan profil dan preferensi saja.

**Excel atau Sheets.** Simpan satu lembar sebagai CSV UTF-8 dengan pemisah koma atau titik koma. Pilih **Impor CSV** dan cocokkan tanggal, jenis, nominal serta dompet. Pemasukan memerlukan sumber, pengeluaran memerlukan kategori, dan transfer memerlukan tujuan. Periksa format angka dan tanggal pada contoh baris. Ekspor transaksi memuat satu baris per transaksi, termasuk transfer dan biaya admin. CSV ringkasan dari Laporan hanya untuk analisis.

**Duplikat.** ID yang sama dengan isi sama dilewati. Tinjau transaksi mirip dan konflik sebelum mengimpor. Saat mencatat manual, Saku mengingatkan jika ada catatan serupa dalam lima menit terakhir. Pilih **Periksa transaksi duplikat** untuk meninjau seluruh riwayat. Centang hanya transaksi yang ingin dihapus dan periksa perubahan saldo sebelum menyetujui.

## Personalisasi

Ketuk avatar di **Beranda** atau buka [Pengaturan](https://piscesnoir1414.github.io/saku/#pengaturan). Isi nama panggilan jika ingin disapa dengan nama. Pilih avatar maskot, inisial, atau foto dari galeri. Foto dipotong persegi dan diperkecil menjadi 256 × 256 piksel di perangkat.

Pilih warna aksen, mode tampilan, animasi, dan ekspresi maskot. Di **Sesuaikan Beranda**, geser pegangan atau gunakan panah untuk mengurutkan bagian. Centang bagian yang ingin ditampilkan. Sapaan dan saldo selalu terlihat. Catatan terakhir menampilkan hingga lima transaksi.

Di **Preferensi transaksi**, pilih dompet utama, jenis transaksi tombol **+**, dan tampilan nominal saat membuka aplikasi. Backup JSON menyertakan profil, foto avatar, dan pengaturan. File lama tanpa profil mempertahankan preferensi perangkat saat dipulihkan.

## Laporan lanjutan

Buka [Laporan → Analisis](https://piscesnoir1414.github.io/saku/#laporan). Pilih 30 hari, 3 bulan, 6 bulan, 12 bulan, tahun ini atau tanggal sendiri. Pilihan beberapa bulan dimulai tanggal 1 bulan pertama dan berakhir hari ini. Pilih satu dompet untuk menyaring hasil. Ketuk batang grafik untuk membaca angkanya. Ketuk kategori untuk melihat transaksi yang membentuk totalnya.

Arus kas bersih adalah pemasukan dikurangi seluruh pengeluaran, termasuk tabungan dan biaya admin. Nominal transfer antar dompet dan saldo awal dikecualikan. Perbandingan memakai jumlah hari yang sama tepat sebelum periode pilihan. Belanja harian mengecualikan tabungan dan dibagi semua hari dalam periode itu. Rasio tabungan adalah persentase pemasukan yang dicatat sebagai tabungan atau investasi.

Saat nominal terlihat, **CSV** mengunduh ringkasan sesuai rentang grafik. Gunakan backup JSON di **Data & backup** untuk memulihkan data lengkap.

## Saku Insight

Di **Beranda**, geser kartu Saku Insight untuk membaca hingga tiga pesan. Ketuk **Lihat detail** untuk melihat rata-rata harian, kategori belanja terbesar, perbandingan dengan bulan lalu, dan progres anggaran.

Saku calculates these insights on your device. Daily spending includes needs, wants, and transfer fees. Savings and investments count toward your savings allocation. Monthly reports still show all recorded expenses.

The forecast appears after you record spending on seven different dates this month. It uses all elapsed calendar days, including days without spending. The comparison uses the same date range in both months and requires spending in each period.

## How the budget works

Wallets tell you **where the money is**. The 50/30/20 budget tells you **what it’s for**. Each new income entry adds to three spending limits. For example, a salary of Rp5.000.000 adds:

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

Both features run on-device. Saku never records recurring transactions automatically. Backup version 3 includes goals and schedules; existing version 1 and 2 backups remain supported.

## Privacy and offline use

- **Local records.** Transactions stay in your browser’s IndexedDB. Saku doesn’t sync between devices, access your accounts, or move money.
- **Hidden amounts.** The eye button masks amounts in the overview, history, reports, and plans. Forms and JSON backups still show the original values. Keep backup files private.
- **Offline access.** A service worker caches the app after the first online visit. To pick up an update, open Saku online, close all Saku windows and tabs, then reopen it. Check the version in **Data & backup**.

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

I wanted a simple way to track everyday spending across cash, GoPay, and my bank account without counting a top-up as new income. I came up with the idea, defined the features, and guided the design. I used AI for the full technical implementation, including the interface, code, and testing.
