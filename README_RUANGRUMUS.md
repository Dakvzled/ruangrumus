# RuangRumus • Media Pembelajaran Pengolahan Data Spreadsheet Informatika Fase D

Aplikasi web interaktif pembelajaran pengolahan data lembar kerja (*spreadsheet*) untuk siswa SMP kelas IX (Kurikulum Merdeka), dikembangkan berdasarkan proposal penelitian pengembangan media pembelajaran di **SMP Negeri 4 Surakarta (Sekolah Berpredikat Adiwiyata)**.

> **Slogan:** *"Berani coba, berani salah, jadi paham."*  
> **Pengembang:** Ahmad Dhani Kusuma (NIM: K3524003) — Pendidikan Teknik Informatika dan Komputer, FKIP UNS.  
> **Guru Mitra:** Bapak M. Ansari Nurahmawan (Guru Informatika SMPN 4 Surakarta).

---

## 🌟 Fitur Utama Sesuai Spesifikasi Proposal

### 1. Sistem Autentikasi Fleksibel & Terproteksi (QA Basic)
- **Masuk Cepat (Guest Session):** Siswa dapat langsung belajar tanpa registrasi email dengan mengisi nama panggilan, kelas, nomor absen, dan menyetujui **Piagam Belajar** (3 janji lingkungan belajar aman).
- **Akun Terdaftar (Registered Account):** Registrasi dan login akun permanen dengan penyimpanan data profil lokal (Local-first persistence).
- **Mode Guru (Teacher Role):** Akses khusus pendamping kelas untuk memantau rekap skor siswa, grafik kesalahan dominan, dan menjawab pertanyaan anonim.
- **Akun Demo Bawaan:**
  - **Guru:** Username `guru` | Password `password123`
  - **Siswa:** Username `dhani` | Password `siswa123`

### 2. Manajemen Kelas Tersimpan (*Saved Class*)
- Siswa dapat menyimpan dan berpindah kelas aktif (*e.g.* `9A-ADW`, `9B-KOMP`, `9C-TIK`, `9D-RUMUS`).
- Fitur gabung kelas baru menggunakan kode kelas (*join class by code*).
- Guru dapat membuat kelas baru dan mengelola alur misi tiap kelas.

### 3. Sistem *Objective Quest* & Lencana (*Non-toxic Gamification*)
- Tantangan berjenjang harian dan per modul:
  - *Ikrar Piagam Belajar* (+50 XP)
  - *Uji Cek Awal 5 Menit* (+100 XP)
  - *Tuntaskan Penjumlahan Kertas Adiwiyata* (+150 XP, Lencana Pakar Rumus)
  - *Berani Belajar Dari Kesalahan* (+120 XP, Lencana Berani Salah)
  - *Kirim Pertanyaan Diam-diam* (+80 XP, Lencana Penanya Santun)
  - *Tuntaskan Kasus Bank Sampah Sebulan* (+250 XP, Lencana Pahlawan Adiwiyata)
- Lencana dirancang tanpa sistem papan peringkat (*leaderboard*) beracun antarsiswa, sehingga siswa merasa aman untuk mencoba dan salah.

### 4. Alur Pembelajaran Sistematis: Amati – Tiru – Ubah – Tiket Keluar (± 20 Menit)
- **Langkah 1 • Pemantik (2 Menit):** Masalah kontekstual nyata seputar pencatatan manual Bank Sampah Adiwiyata + kata motivasi awal.
- **Langkah 2 • Amati (4 Menit):** Contoh terselesaikan (*Worked example*) dilengkapi fitur interaktif **Bedah Rumus** dengan pewarnaan token (Fungsi, Rentang, Sel, Nilai).
- **Langkah 3 • Tiru di Lab Rumus (6 Menit):** Latihan terbimbing dengan bilah rumus aktif (*fx*), tabel data reaktif, dan **Petunjuk 3 Tingkat** (*Hint 1: Arah, Hint 2: Lokasi, Hint 3: Solusi terpandu setelah 3x salah*).
- **Langkah 4 • Ubah (6 Menit):** Latihan mandiri dengan simulator lembar kerja reaktif; siswa mengubah angka dan menyaksikan rumus menghitung ulang otomatis.
- **Langkah 5 • Tiket Keluar (2 Menit):** 3 soal evaluasi penutup + skala keyakinan 1–5 ⭐.
- **Kartu Hasil & Kesimpulan Otomatis:** Menghitung skor modul ($0.6 \times \text{Ubah} + 0.4 \times \text{Tiket Keluar}$), kesalahan dominan, dan rekomendasi otomatis.

### 5. Mesin Rumus (*Formula Engine*) & Klasifikasi Error Spesifik (E1 – E6)
Simulator formula di sisi peramban mengevaluasi fungsi:
- `SUM`, `AVERAGE`, `MAX`, `MIN`, `COUNT`, `COUNTA`, `IF`, `COUNTIF`, operator matematika, dan perbandingan.
- Mendukung pemisah titik koma (`;`) standar Indonesia maupun koma (`,`).
- **Taksonomi Kesalahan E1 – E6:**
  - **E1:** Rumus tidak diawali tanda sama dengan (`=`).
  - **E2:** Menggunakan tanda koma (`,`) alih-alih titik dua (`:`) untuk rentang sel.
  - **E3:** Rentang sel kurang atau lebih satu sel (*range off-by-one*).
  - **E4:** Salah memilih nomor baris atau huruf kolom target.
  - **E5:** Mengetik angka tetap langsung (*hardcoded static number*) alih-alih rumus.
  - **E6:** Tanda kurung tidak seimbang, tanda kutip teks terlewat, atau ejaan nama fungsi *typo*.

### 6. Lab Urut & "Cek Sinkron" (Modul 4)
Visualisasi komparatif interaktif yang mendemonstrasikan bahaya fatal jika siswa hanya mengurutkan satu kolom saja (data nilai terlepas dari nama pemiliknya) dibandingkan mengurutkan seluruh rentang tabel (*sinkron*).

### 7. Kotak Tanya Diam-diam (*Anonymous Question Box*)
Wadah bertanya privat tanpa nama dan nomor absen untuk mengatasi rasa malu atau takut salah saat bertanya di depan teman sekelas.

### 8. Aksesibilitas WCAG 2.2 & Mode Luring (PWA)
- Rasio kontras teks $\ge 4.5:1$ terverifikasi.
- Pengatur ukuran huruf: Normal, Besar, Ekstra Besar.
- Mode Kontras Tinggi & Efek Suara Sintetis (*Web Audio API*).
- Berjalan 100% tanpa internet (*offline*) setelah pemuatan pertama melalui **Service Worker** dan **Cache API**.

---

## 🧪 Laporan Pengujian Mutu (QA Automated Test Suite)

Aplikasi dilengkapi dengan rangkaian uji otomatis terintegrasi (`js/qa-suite.js` dan antarmuka visual `test-runner.html`).

Hasil eksekusi 34 *test cases* otomatis:
```
==================================================
HASIL PENGUJIAN QA: 34/34 Uji LULUS (100% Passed)
STATUS: SELURUH MODUL & SISTEM LULUS VERIFIKASI ✓
==================================================
```

| Grup Pengujian | Cakupan Uji | Status |
| :--- | :--- | :---: |
| **Grup 1: Autentikasi** | Validasi form kosong, persetujuan Piagam Belajar, sesi Masuk Cepat, registrasi akun baru, cegah username duplikat, login sukses/gagal, hak akses Guru. | **LULUS (8/8)** |
| **Grup 2: Saved Class** | Muat kelas default, gabung kelas via kode valid/invalid, ganti kelas aktif tersimpan, pembuatan kelas baru oleh Guru. | **LULUS (5/5)** |
| **Grup 3: Formula Engine & E1–E6** | Evaluasi SUM, AVERAGE, MAX, MIN, IF, COUNTIF, pemisah koma/titik koma, deteksi presisi error E1 sampai E6. | **LULUS (13/13)** |
| **Grup 4: Objective Quest & XP** | Akumulasi XP, kenaikan progres quest, klaim reward XP, penganugerahan lencana "Berani Salah". | **LULUS (4/4)** |
| **Grup 5: Formula Penilaian** | Validasi bobot $0.6 \times \text{Ubah} + 0.4 \times \text{Tiket Keluar}$, batas tuntas $\ge 70$. | **LULUS (2/2)** |
| **Grup 6: Tanya Anonim & Luring** | Pengiriman pertanyaan anonim, antrean penyimpanan lokal, pembersihan antrean saat daring. | **LULUS (2/2)** |

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi dapat dijalankan melalui beberapa cara:

### Cara 1: Menggunakan Web Server Laragon (Rekomendasi)
Karena file berada di `c:\laragon\www\sampahrute`:
1. Buka Laragon dan pastikan Apache/Nginx aktif.
2. Buka peramban (*Chrome / Edge / Firefox*), akses:
   ```
   http://localhost/sampahrute
   ```
   atau `http://sampahrute.test` jika fitur Pretty URL aktif.

### Cara 2: Membuka Langsung Berkas HTML
Cukup klik dua kali berkas [index.html](file:///c:/laragon/www/sampahrute/index.html) di File Explorer, atau buka terminal:
```powershell
Start-Process "c:\laragon\www\sampahrute\index.html"
```

### Cara 3: Menjalankan QA Automated Test Runner
Buka langsung [test-runner.html](file:///c:/laragon/www/sampahrute/test-runner.html) di peramban, atau klik tombol **QA Test** di sudut kanan atas aplikasi utama.
