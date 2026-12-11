# Riwayat versi Saku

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
