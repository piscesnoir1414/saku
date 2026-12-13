# Saku

Catatan keuangan pribadi yang sederhana, berbahasa Indonesia, dan nyaman digunakan di iPhone. Saku membantu mencatat pemasukan, memahami pengeluaran, serta melihat saldo Cash, GoPay, dan Bank dalam satu tempat.

**[Buka Saku](https://piscesnoir1414.github.io/saku/)** · Versi **0.2.0** · [Riwayat pembaruan](CHANGELOG.md)

## Tentang pembuatan proyek ini

Saku saya buat dengan bantuan AI sepenuhnya untuk implementasi teknisnya, termasuk penulisan kode, penyusunan tampilan, dan pengujian. Ide, dasar pemikiran, kebutuhan yang ingin diselesaikan, serta arah pengembangan fiturnya berasal dari saya sendiri.

Saya menentukan apa yang ingin dibuat, memberikan arahan dan masukan, lalu menggunakan AI untuk mewujudkannya menjadi aplikasi yang dapat digunakan. Proyek ini berangkat dari kebutuhan pribadi untuk mencatat uang dengan cara yang lebih sederhana dan sesuai kebiasaan sehari-hari.

## Fitur utama

- Pencatatan pemasukan dan pengeluaran, termasuk edit dan hapus transaksi.
- Saldo terpisah untuk **Cash, GoPay, dan Bank**, serta total saldo gabungan.
- Saldo awal tiap dompet dan pencatatan pindah uang, termasuk biaya admin.
- Pembagian anggaran otomatis: **50% kebutuhan pokok, 30% keinginan, dan 20% tabungan & investasi**.
- Rekap bulanan untuk pemasukan, pengeluaran, dan kelompok pengeluaran.
- Grafik pengeluaran per kategori dan perbandingan rentang tanggal yang sama selama bulan berjalan.
- Tema gelap mengikuti perangkat. Ikon mata menyamarkan nominal di Ringkasan, Riwayat, dan Rekap. Formulir dan backup tetap memuat nilai asli.
- Pencarian serta filter riwayat berdasarkan jenis transaksi, dompet, dan bulan.
- Unduh dan pulihkan backup sebagai file JSON.
- Dapat ditambahkan ke layar utama iPhone dan digunakan offline setelah persiapan selesai.

## Cara menggunakan

1. Buka **https://piscesnoir1414.github.io/saku/** melalui Safari di iPhone atau browser di komputer.
2. Atur saldo awal Cash, GoPay, dan Bank, lalu mulai mencatat transaksi. Jangan masukkan lagi uang yang sudah dicatat sebagai pemasukan.
3. Gunakan **Pindah uang** untuk top up GoPay atau tarik tunai. Perpindahan antar dompet tidak dihitung sebagai pemasukan baru; biaya admin dicatat sebagai pengeluaran.
4. Untuk memasang di iPhone, pilih **Bagikan → Tambahkan ke Layar Utama**. Periksa kesiapan offline di **Data & backup**.
5. Unduh backup secara berkala dan simpan di Files atau iCloud Drive.

Saldo awal menambah saldo dompet tanpa menambah pemasukan atau anggaran. Anggaran dihitung dari seluruh pemasukan yang tercatat dan tidak direset setiap bulan.

Rekap bulanan mengikuti tanggal transaksi. Pindah uang antar dompet dan saldo awal tidak dihitung sebagai arus bulanan, sedangkan biaya admin masuk pengeluaran. Jika catatan diedit, rekap bulan terkait ikut diperbarui.

## Penyimpanan data

Saku tidak memerlukan akun. Catatan keuangan disimpan secara lokal di browser pada perangkat yang digunakan melalui IndexedDB. Aplikasi tidak menyinkronkan transaksi antarperangkat dan tidak terhubung ke rekening Bank atau akun GoPay.

Mengganti perangkat, browser, atau alamat situs tidak otomatis membawa catatan lama. Menghapus data situs dapat menghapus catatan. Gunakan fitur backup untuk memindahkan atau memulihkan data. File backup berisi catatan keuanganmu, jadi simpan secara pribadi.

## Teknologi dan pembaruan

Saku menggunakan HTML, CSS, dan JavaScript, dengan service worker untuk penggunaan offline. Situs ini dipublikasikan melalui GitHub Pages. Berkas aplikasi di repository ini dapat disajikan langsung oleh hosting statis, tanpa langkah build.

Nomor versi terlihat di bagian bawah Ringkasan dan halaman Data & backup. Setelah pembaruan, buka dengan internet, tutup seluruh jendela Saku, lalu buka kembali agar versi baru aktif. Daftar perubahan tersedia di [CHANGELOG.md](CHANGELOG.md).
