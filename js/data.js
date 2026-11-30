/**
 * RuangRumus - Bank Data Kurikulum, Modul, Soal, Kelas & Quest
 * Berdasarkan Proposal Pengembangan Media Pembelajaran Informatika Fase D
 * Ahmad Dhani Kusuma - Universitas Negeri Sebelas Maret (2026)
 */

const RuangRumusData = {
  appInfo: {
    name: 'RuangRumus',
    subtitle: 'Media Pembelajaran Pengolahan Data Spreadsheet Informatika Fase D',
    slogan: 'Berani coba, berani salah, jadi paham.',
    school: 'SMP Negeri 4 Surakarta (Sekolah Berpredikat Adiwiyata)',
    teacher: 'Bapak M. Ansari Nurahmawan',
    author: 'Ahmad Dhani Kusuma',
    nim: 'K3524003'
  },

  // Piagam Belajar (Safe environment commitments)
  studyCharter: [
    { id: 'p1', text: 'Saya tidak takut salah, karena salah adalah langkah pertama untuk paham.' },
    { id: 'p2', text: 'Saya akan mencoba sendiri sebelum melihat kunci jawaban.' },
    { id: 'p3', text: 'Saya akan menggunakan bahasa yang santun ketika bertanya kepada guru.' }
  ],

  // Cek Awal (Diagnostik 5 Menit - Proposal Subbab 3.3)
  diagnosticTest: [
    {
      id: 'd1',
      tp: 'TP1',
      question: 'Pada tabel lembar kerja, sel yang terletak pada pertemuan kolom C dan baris 4 disebut dengan alamat ....',
      options: ['4C', 'C4', 'C:4', 'Row 4 Col C'],
      correct: 1,
      explanation: 'Alamat sel selalu ditulis dengan huruf kolom terlebih dahulu, lalu diikuti nomor baris (contoh: C4).'
    },
    {
      id: 'd2',
      tp: 'TP2',
      question: 'Karakter wajib yang harus diketik paling awal sebelum menuliskan fungsi atau perhitungan adalah ....',
      options: ['Tanda pagar (#)', 'Tanda titik dua (:)', 'Tanda sama dengan (=)', 'Tanda petik ganda (")'],
      correct: 2,
      explanation: 'Semua rumus dan fungsi spreadsheet wajib diawali dengan tanda sama dengan (=).'
    },
    {
      id: 'd3',
      tp: 'TP2',
      question: 'Untuk menjumlahkan seluruh angka dari sel B2 sampai E2 sekaligus, fungsi dan rentang yang paling tepat adalah ....',
      options: ['=SUM(B2,E2)', '=SUM(B2:E2)', '=ADD(B2..E2)', '=TOTAL(B2-E2)'],
      correct: 1,
      explanation: 'Fungsi SUM digunakan untuk menjumlahkan, dan tanda titik dua (:) menyatakan rentang dari sel awal ke sel akhir.'
    },
    {
      id: 'd4',
      tp: 'TP3',
      question: 'Manakah penulisan fungsi logika IF yang benar untuk memberikan nilai "Lulus" jika nilai sel A1 >= 75 dan "Remedial" jika tidak?',
      options: [
        '=IF(A1>=75; "Lulus"; "Remedial")',
        '=IF(A1>=75: Lulus: Remedial)',
        '=IF(A1>=75 then "Lulus" else "Remedial")',
        '=LOGIKA(A1>=75; Lulus; Remedial)'
      ],
      correct: 0,
      explanation: 'Sintaks fungsi IF adalah =IF(uji_logika; nilai_jika_benar; nilai_jika_salah) dengan teks diapit tanda kutip.'
    },
    {
      id: 'd5',
      tp: 'TP4',
      question: 'Jika kamu ingin mengurutkan data siswa berdasarkan nilai tertinggi tanpa merusak nama siswa, langkah yang benar adalah ....',
      options: [
        'Memblok kolom nilai saja lalu langsung menekan tombol sort',
        'Memblok seluruh tabel (nama dan nilai) sebelum mengurutkan dengan kunci kolom nilai',
        'Menghapus nama siswa terlebih dahulu',
        'Mengurutkan secara manual satu per satu'
      ],
      correct: 1,
      explanation: 'Seluruh tabel harus diblok agar data baris tetap sinkron dan nilai tidak terlepas dari nama pemiliknya.'
    }
  ],

  // 4 Modul Terstruktur + 1 Misi Bonus (Use-Modify-Create / Amati-Tiru-Ubah)
  modules: [
    {
      id: 'modul-1',
      num: 1,
      title: 'Kenali Tabelmu',
      target: 'TP1: Mengidentifikasi struktur lembar kerja dan jenis data',
      duration: '± 20 menit',
      badgeId: 'tuntas-1',
      spark: {
        title: 'Petugas Bank Sampah Kebingungan!',
        story: 'Petugas Bank Sampah SMP Negeri 4 Surakarta mencatat setoran kardus dan botol plastik dari 15 kelas setiap hari Jumat di buku tulis biasa. Saat pembina Adiwiyata meminta data setoran kelas IX-A bulan lalu, petugas harus membalik lembar demi lembar buku selama 1 jam! Bagaimana lembar kerja digital (spreadsheet) dapat membantu merapikan pencatatan ini?',
        quote: 'Data yang terstruktur rapi memudahkan penemuan informasi dalam hitungan detik!'
      },
      observe: {
        title: 'Bedah Struktur Tabel & Jenis Data',
        summary: 'Lembar kerja terdiri dari kolom (huruf A, B, C...) dan baris (angka 1, 2, 3...). Pertemuannya disebut SEL.',
        sampleTable: {
          headers: ['A', 'B', 'C', 'D'],
          rows: [
            ['Baris 1', 'Kategori', 'Berat (kg)', 'Tanggal'],
            ['Baris 2', 'Kardus', '15', '2026-10-02'],
            ['Baris 3', 'Botol PET', '8.5', '2026-10-02'],
            ['Baris 4', 'Kaleng', '3', '2026-10-02']
          ]
        },
        anatomy: [
          { token: 'Kolom B', desc: 'Garis vertikal bersimbol huruf alfabet. Menyimpan atribut sejenis.', color: 'indigo' },
          { token: 'Baris 2', desc: 'Garis horizontal bernomor angka. Menyimpan satu entitas rekaman data.', color: 'emerald' },
          { token: 'Sel B2', desc: 'Pertemuan Kolom B dan Baris 2 berisi nilai "Kardus" bertipe TEKS.', color: 'coral' },
          { token: 'Sel C2', desc: 'Pertemuan Kolom C dan Baris 2 berisi angka "15" bertipe NUMERIK/ANGKA.', color: 'teal' }
        ]
      },
      imitate: {
        title: 'Lab Rumus: Tunjukkan Alamat Sel',
        instruction: 'Jawablah pertanyaan penunjukan alamat sel dan identifikasi data pada tabel di bawah ini.',
        tableData: {
          headers: ['', 'A', 'B', 'C', 'D'],
          rows: [
            ['1', 'Jenis Sampah', 'Senin (kg)', 'Rabu (kg)', 'Jumat (kg)'],
            ['2', 'Kertas', '12', '15', '11'],
            ['3', 'Plastik', '8', '6', '10'],
            ['4', 'Kaleng', '3', '4', '2']
          ],
          cells: {
            A1: 'Jenis Sampah', B1: 'Senin', C1: 'Rabu', D1: 'Jumat',
            A2: 'Kertas', B2: 12, C2: 15, D2: 11,
            A3: 'Plastik', B3: 8, C3: 6, D3: 10,
            A4: 'Kaleng', B4: 3, C4: 4, D4: 2
          }
        },
        questions: [
          {
            id: 'm1-q1',
            type: 'cell_pick',
            prompt: 'Di sel manakah angka setoran kertas hari Rabu (nilai 15) tersimpan?',
            expectedAnswer: 'C2',
            expectedFormula: 'C2',
            hint1: 'Cari kolom hari Rabu dan baris Kertas.',
            hint2: 'Hari Rabu ada di kolom C dan Kertas ada di baris 2.',
            hint3: 'Alamat selnya adalah C2.'
          },
          {
            id: 'm1-q2',
            type: 'cell_pick',
            prompt: 'Di sel manakah angka setoran plastik hari Senin (nilai 8) tersimpan?',
            expectedAnswer: 'B3',
            expectedFormula: 'B3',
            hint1: 'Cari kolom hari Senin dan baris Plastik.',
            hint2: 'Kolom B dan baris 3.',
            hint3: 'Alamat selnya adalah B3.'
          },
          {
            id: 'm1-q3',
            type: 'data_type',
            prompt: 'Nilai pada sel A2 ("Kertas") termasuk jenis data apa?',
            expectedAnswer: 'Teks',
            expectedFormula: 'Teks',
            options: ['Teks (Label/String)', 'Angka (Numerik)', 'Tanggal (Date)', 'Rumus'],
            hint1: 'Perhatikan apakah nilainya berupa huruf atau angka.',
            hint2: 'Nilai "Kertas" adalah kata-kata keterangan.',
            hint3: 'Pilihlah tipe data Teks.'
          },
          {
            id: 'm1-q4',
            type: 'data_type',
            prompt: 'Nilai pada sel D4 (nilai 2) termasuk jenis data apa?',
            expectedAnswer: 'Angka',
            expectedFormula: 'Angka',
            options: ['Teks (Label/String)', 'Angka (Numerik)', 'Tanggal (Date)', 'Logika'],
            hint1: 'Nilai tersebut dapat dihitung secara matematis.',
            hint2: 'Nilai 2 adalah nilai kuantitatif bobot sampah.',
            hint3: 'Pilihlah tipe data Angka (Numerik).'
          }
        ]
      },
      modify: {
        title: 'Ubah Data Secara Mandiri',
        description: 'Ubah data pada sel tabel interaktif di bawah dan amati bagaimana tipe data otomatis dikenali.',
        interactiveTask: 'Ganti nama sampah pada sel A4 dari "Kaleng" menjadi "Kaca", dan ubah setoran B2 dari 12 menjadi 20.',
        targetCell: 'A4',
        targetValue: 'Kaca'
      },
      exitTicket: [
        {
          id: 'et1-1',
          question: 'Penulisan alamat sel yang tepat untuk pertemuan antara kolom F dan baris 10 adalah ....',
          options: ['10F', 'F10', 'F:10', 'Cell(10, F)'],
          correct: 1
        },
        {
          id: 'et1-2',
          question: 'Manakah di antara nilai berikut yang diperlakukan sebagai tipe data TEKS oleh spreadsheet?',
          options: ['1500', '2026-11-30', '"Kelas IX-A"', '75.5'],
          correct: 2
        },
        {
          id: 'et1-3',
          question: 'Apa keuntungan utama membedakan jenis data angka dengan jenis data teks pada lembar kerja?',
          options: [
            'Agar warnanya otomatis berubah menjadi pelangi',
            'Data angka dapat diproses dengan operasi matematika dan fungsi statistik, sedangkan teks tidak',
            'Agar lembar kerja tidak bisa disimpan',
            'Tidak ada keuntungan sama sekali'
          ],
          correct: 1
        }
      ]
    },

    {
      id: 'modul-2',
      num: 2,
      title: 'Rumus Pertamaku',
      target: 'TP2: Menulis rumus dan fungsi dasar (SUM, AVERAGE, MAX, MIN, COUNT)',
      duration: '± 20 menit',
      badgeId: 'tuntas-2',
      spark: {
        title: 'Menghitung Cepat Tanpa Pusing!',
        story: 'Setiap akhir pekan, kader Adiwiyata SMP Negeri 4 Surakarta harus merekap total setoran kertas dari Senin sampai Kamis. Mengetik satu per satu di kalkulator memakan waktu dan berisiko salah tekan tombol. Dengan satu rumus spreadsheet, 100 baris data bisa dijumlahkan dalam 1 detik!',
        quote: 'Jangan hitung manual apa yang bisa dihitung otomatis oleh rumus!'
      },
      observe: {
        title: 'Bedah Rumus Penjumlahan Rentang (=SUM)',
        summary: 'Rumus selalu diawali dengan tanda sama dengan (=), diikuti nama fungsi, dan rentang sel diapit kurung.',
        formulaExamined: '=SUM(B2:E2)',
        anatomy: [
          { token: '=', desc: 'Tanda Wajib di awal. Memberitahu sistem bahwa isi sel adalah rumus perhitungan.', color: 'indigo' },
          { token: 'SUM', desc: 'Nama Fungsi untuk menjumlahkan seluruh nilai pada sekumpulan sel.', color: 'purple' },
          { token: '(', desc: 'Kurung Buka untuk memasukkan argumen rumus.', color: 'gray' },
          { token: 'B2', desc: 'Alamat Sel Awal dari data yang ingin dijumlahkan.', color: 'coral' },
          { token: ':', desc: 'Titik Dua berarti rentang "sampai dengan" (bukan koma!).', color: 'amber' },
          { token: 'E2', desc: 'Alamat Sel Akhir dari data yang ingin dijumlahkan.', color: 'coral' },
          { token: ')', desc: 'Kurung Tutup pelengkap penutup formula.', color: 'gray' }
        ]
      },
      imitate: {
        title: 'Lab Rumus: Praktik Fungsi Dasar Adiwiyata',
        instruction: 'Ketikkan rumus pada kotak formula (fx) untuk sel yang ditentukan. Perhatikan tabel data Bank Sampah.',
        tableData: {
          headers: ['', 'A', 'B', 'C', 'D', 'E', 'F'],
          rows: [
            ['1', 'Jenis', 'Sen', 'Sel', 'Rab', 'Kam', 'Total'],
            ['2', 'Kertas', '12', '9', '15', '11', '...'],
            ['3', 'Plastik', '8', '14', '6', '10', '...'],
            ['4', 'Kaleng', '3', '5', '4', '2', '...']
          ],
          cells: {
            A1: 'Jenis', B1: 'Sen', C1: 'Sel', D1: 'Rab', E1: 'Kam', F1: 'Total',
            A2: 'Kertas', B2: 12, C2: 9, D2: 15, E2: 11,
            A3: 'Plastik', B3: 8, C3: 14, D3: 6, E3: 10,
            A4: 'Kaleng', B4: 3, C4: 5, D4: 4, E4: 2
          }
        },
        questions: [
          {
            id: 'm2-q1',
            targetCell: 'F2',
            prompt: 'Tulis rumus pada sel F2 untuk menjumlahkan total setoran Kertas dari Senin sampai Kamis.',
            expectedFormula: '=SUM(B2:E2)',
            expectedValue: 47,
            hint1: 'Gunakan fungsi penjumlahan SUM.',
            hint2: 'Rentang data kertas ada di baris 2 dari kolom B sampai E.',
            hint3: 'Ketik persis: =SUM(B2:E2)'
          },
          {
            id: 'm2-q2',
            targetCell: 'F3',
            prompt: 'Tulis rumus pada sel F3 untuk menjumlahkan total setoran Plastik dari Senin sampai Kamis.',
            expectedFormula: '=SUM(B3:E3)',
            expectedValue: 38,
            hint1: 'Data plastik berada pada baris ke-3.',
            hint2: 'Awali dengan =SUM( lalu tentukan rentang dari B3 sampai E3.',
            hint3: 'Ketik persis: =SUM(B3:E3)'
          },
          {
            id: 'm2-q3',
            targetCell: 'B5',
            prompt: 'Tulis rumus untuk menghitung RATA-RATA setoran kertas dari Senin sampai Kamis (B2:E2).',
            expectedFormula: '=AVERAGE(B2:E2)',
            expectedValue: 11.75,
            hint1: 'Fungsi rata-rata dalam spreadsheet adalah AVERAGE.',
            hint2: 'Bentuk rumus: =AVERAGE(sel_awal:sel_akhir).',
            hint3: 'Ketik persis: =AVERAGE(B2:E2)'
          },
          {
            id: 'm2-q4',
            targetCell: 'B6',
            prompt: 'Tulis rumus untuk mencari setoran TERBESAR (maksimum) pada seluruh data setoran (B2:E4).',
            expectedFormula: '=MAX(B2:E4)',
            expectedValue: 15,
            hint1: 'Gunakan fungsi MAX untuk mencari nilai tertinggi.',
            hint2: 'Rentang mencakup seluruh angka dari B2 sampai pojok kanan bawah E4.',
            hint3: 'Ketik persis: =MAX(B2:E4)'
          }
        ]
      },
      modify: {
        title: 'Ubah & Amati: Kekuatan Rumus Dinamis',
        description: 'Bandingkan rumus dinamis dengan angka tetap. Ubah angka setoran Senin pada sel B2 dari 12 menjadi 25. Perhatikan nilai Total F2 akan otomatis melesat dari 47 menjadi 60!',
        targetCell: 'B2',
        initialValue: 12,
        actionPrompt: 'Ketik angka 25 pada sel B2 dan tekan tombol Simulasi Ubah Data.'
      },
      exitTicket: [
        {
          id: 'et2-1',
          question: 'Seorang siswa mengetik "SUM(B2:E2)" di sel total. Sel tersebut hanya memunculkan tulisan itu dan tidak menghitung angka. Apa kesalahannya?',
          options: [
            'Kurang tanda sama dengan (=) di awal rumus',
            'Seharusnya menggunakan tanda tanya (?)',
            'Huruf SUM harus ditulis dengan huruf kecil',
            'Komputernya rusak'
          ],
          correct: 0
        },
        {
          id: 'et2-2',
          question: 'Perhatikan dua cara pengisian sel: Siswa A mengetik "47", sedangkan Siswa B mengetik "=SUM(B2:E2)". Manakah pernyataan yang paling tepat?',
          options: [
            'Cara Siswa A lebih baik karena tidak perlu menghafal rumus',
            'Cara Siswa B lebih unggul karena jika angka di B2 berubah, total di sel B ikut berubah otomatis',
            'Kedua cara menghasilkan efek yang sama persis saat data diperbarui',
            'Cara Siswa B membuat komputer lambat'
          ],
          correct: 1
        },
        {
          id: 'et2-3',
          question: 'Fungsi yang digunakan untuk mencari nilai setoran terendah dari rentang B2:E2 adalah ....',
          options: ['=LOW(B2:E2)', '=MIN(B2:E2)', '=LEAST(B2:E2)', '=BOTTOM(B2:E2)'],
          correct: 1
        }
      ]
    },

    {
      id: 'modul-3',
      num: 3,
      title: 'Ambil Keputusan',
      target: 'TP3: Menerapkan fungsi logika IF dan COUNTIF',
      duration: '± 20 menit',
      badgeId: 'tuntas-3',
      spark: {
        title: 'Target Adiwiyata: Siapa yang Tercapai?',
        story: 'Sekolah menetapkan target: setiap jenis sampah yang terkumpul minimal 40 kg seminggu akan diberi status "Tercapai" dan mendapat lencana Adiwiyata Hijau, sedangkan jika kurang dari 40 kg diberi status "Belum". Daripada memeriksa puluhan baris dengan mata lelah, mari biarkan fungsi IF yang memutuskan secara otomatis!',
        quote: 'Logika komputer bekerja cepat, objektif, dan tidak pernah lelah memeriksa syarat.'
      },
      observe: {
        title: 'Bedah Logika Fungsi IF & COUNTIF',
        summary: 'Fungsi IF memiliki tiga bagian: Syarat Uji, Hasil jika Benar, dan Hasil jika Salah.',
        formulaExamined: '=IF(F2>=40; "Tercapai"; "Belum")',
        anatomy: [
          { token: 'IF', desc: 'Fungsi pengambil keputusan bersyarat.', color: 'indigo' },
          { token: 'F2>=40', desc: 'Uji Logika: Apakah nilai sel F2 lebih besar atau sama dengan 40?', color: 'coral' },
          { token: ';', desc: 'Pemisah argumen (bisa titik koma atau koma sesuai pengaturan).', color: 'gray' },
          { token: '"Tercapai"', desc: 'Nilai jika Benar: Ditampilkan jika F2 memenuhi syarat >= 40.', color: 'emerald' },
          { token: '"Belum"', desc: 'Nilai jika Salah: Ditampilkan jika F2 tidak memenuhi syarat (< 40).', color: 'amber' }
        ]
      },
      imitate: {
        title: 'Lab Rumus: Menentukan Status Adiwiyata',
        instruction: 'Tuliskan formula fungsi IF atau COUNTIF pada baris Bank Sampah berikut.',
        tableData: {
          headers: ['', 'A', 'F', 'G'],
          rows: [
            ['1', 'Jenis Sampah', 'Total (kg)', 'Status Target'],
            ['2', 'Kertas', '47', '...'],
            ['3', 'Plastik', '38', '...'],
            ['4', 'Kardus', '42', '...']
          ],
          cells: {
            A1: 'Jenis Sampah', F1: 'Total', G1: 'Status Target',
            A2: 'Kertas', F2: 47,
            A3: 'Plastik', F3: 38,
            A4: 'Kardus', F4: 42
          }
        },
        questions: [
          {
            id: 'm3-q1',
            targetCell: 'G2',
            prompt: 'Tulis rumus pada sel G2: jika Total F2 >= 40 maka tampilkan "Tercapai", selain itu tampilkan "Belum".',
            expectedFormula: '=IF(F2>=40; "Tercapai"; "Belum")',
            expectedValue: 'Tercapai',
            hint1: 'Gunakan struktur fungsi IF: =IF(uji; nilai_benar; nilai_salah).',
            hint2: 'Uji logikanya adalah F2>=40. Teks diapit tanda kutip ganda.',
            hint3: 'Ketik persis: =IF(F2>=40; "Tercapai"; "Belum")'
          },
          {
            id: 'm3-q2',
            targetCell: 'G3',
            prompt: 'Tulis rumus pada sel G3 untuk menentukan status Plastik: jika F3 >= 40 tampilkan "Tercapai", selain itu "Belum".',
            expectedFormula: '=IF(F3>=40; "Tercapai"; "Belum")',
            expectedValue: 'Belum',
            hint1: 'Ganti sel target uji menjadi F3.',
            hint2: 'Periksa kembali tanda petik pada teks "Tercapai" dan "Belum".',
            hint3: 'Ketik persis: =IF(F3>=40; "Tercapai"; "Belum")'
          },
          {
            id: 'm3-q3',
            targetCell: 'B6',
            prompt: 'Tulis rumus COUNTIF untuk menghitung berapa jenis sampah di rentang G2:G4 yang berstatus "Tercapai".',
            expectedFormula: '=COUNTIF(G2:G4; "Tercapai")',
            expectedValue: 2,
            hint1: 'Gunakan fungsi COUNTIF(rentang; kriteria).',
            hint2: 'Rentang adalah G2:G4 dan kriteria adalah "Tercapai".',
            hint3: 'Ketik persis: =COUNTIF(G2:G4; "Tercapai")'
          }
        ]
      },
      modify: {
        title: 'Ubah Target Ambang Batas',
        description: 'Jika sekolah menurunkan target dari 40 kg menjadi 35 kg, sel G3 (Plastik seberat 38 kg) akan otomatis berubah dari "Belum" menjadi "Tercapai"!',
        targetCell: 'G3',
        newFormula: '=IF(F3>=35; "Tercapai"; "Belum")'
      },
      exitTicket: [
        {
          id: 'et3-1',
          question: 'Pada rumus =IF(F2>=40; "Tercapai"; "Belum"), bagian "F2>=40" disebut sebagai ....',
          options: ['Nilai jika benar', 'Uji logika (syarat)', 'Rentang penjumlahan', 'Kriteria pencarian'],
          correct: 1
        },
        {
          id: 'et3-2',
          question: 'Mengapa teks seperti "Tercapai" pada rumus IF harus selalu diapit oleh tanda petik ganda (")?',
          options: [
            'Agar spreadsheet mengenalinya sebagai teks, bukan nama rumus atau nama sel',
            'Hanya sebagai pemanis tampilan',
            'Tanda petik membuat angka menjadi lebih besar',
            'Karena komputer tidak menyukai huruf kapital'
          ],
          correct: 0
        },
        {
          id: 'et3-3',
          question: 'Fungsi yang tepat untuk menghitung berapa kali kata "Plastik" muncul pada kolom A adalah ....',
          options: [
            '=SUMIF(A2:A10; "Plastik")',
            '=COUNTIF(A2:A10; "Plastik")',
            '=IFCOUNT(A2:A10; "Plastik")',
            '=FIND(A2:A10; "Plastik")'
          ],
          correct: 1
        }
      ]
    },

    {
      id: 'modul-4',
      num: 4,
      title: 'Rapikan Datamu',
      target: 'TP4: Mengurutkan dan menyaring data tanpa merusak keterkaitan baris (Cek Sinkron)',
      duration: '± 20 menit',
      badgeId: 'tuntas-4',
      spark: {
        title: 'Bencana Data Terlepas: Jangan Asal Sort!',
        story: 'Pernahkah kamu melihat nilai ujian matematika tertukar dengan nama siswa lain? Itu terjadi ketika seseorang hanya memblok kolom nilai saat mengurutkan dari tertinggi ke terendah, sementara kolom nama ditinggalkan! Di modul ini kita pelajari jurus "Cek Sinkron" agar datamu tetap aman dan utuh.',
        quote: 'Satu baris data adalah satu kesatuan yang tidak boleh diceraikan!'
      },
      observe: {
        title: 'Konsep Pengurutan (Sort) & Penyaringan (Filter)',
        summary: 'Sortir Ascending (A-Z / Kecil ke Besar), Descending (Z-A / Besar ke Kecil). Selalu perluas seleksi ke seluruh tabel!',
        sampleTable: {
          headers: ['ID', 'Nama Kelas', 'Setoran (kg)', 'Peringkat'],
          rows: [
            ['1', 'IX-A', '85', '1'],
            ['2', 'IX-B', '62', '3'],
            ['3', 'IX-C', '78', '2']
          ]
        },
        anatomy: [
          { token: 'Blok Rentang Penuh', desc: 'Pilih dari kolom paling kiri sampai kolom paling kanan tabel.', color: 'indigo' },
          { token: 'Kolom Kunci', desc: 'Pilih kolom rujukan untuk urutan (misal: kolom Berat).', color: 'coral' },
          { token: 'Cek Sinkron', desc: 'Periksa apakah ID dan Nama tetap mendampingi angka yang sesuai.', color: 'emerald' }
        ]
      },
      imitate: {
        title: 'Lab Urut & Cek Sinkron',
        instruction: 'Lakukan uji komparasi antara mengurutkan dengan seluruh rentang vs hanya satu kolom agar memahami Cek Sinkron.',
        tableData: {
          headers: ['Baris', 'A', 'B', 'C'],
          rows: [
            ['1', 'Jenis Sampah', 'Setoran (kg)', 'Koordinator'],
            ['2', 'Kardus', '45', 'Dhani'],
            ['3', 'Botol Plastik', '18', 'Ansari'],
            ['4', 'Minyak Jelantah', '32', 'Rumi']
          ],
          cells: {
            A1: 'Jenis Sampah', B1: 'Setoran', C1: 'Koordinator',
            A2: 'Kardus', B2: 45, C2: 'Dhani',
            A3: 'Botol Plastik', B3: 18, C3: 'Ansari',
            A4: 'Minyak Jelantah', B4: 32, C4: 'Rumi'
          }
        },
        questions: [
          {
            id: 'm4-q1',
            type: 'sync_check',
            targetCell: 'B2',
            prompt: 'Agar baris data tetap sinkron saat diurutkan berdasarkan setoran, rentang sel manakah yang harus kamu blok terlebih dahulu?',
            expectedFormula: 'A2:C4',
            expectedAnswer: 'A2:C4',
            hint1: 'Jangan hanya memblok kolom angka (B2:B4).',
            hint2: 'Pilihlah dari kolom pertama (A) sampai kolom terakhir (C) dari baris 2 sampai 4.',
            hint3: 'Ketik rentang lengkap: A2:C4'
          },
          {
            id: 'm4-q2',
            type: 'sync_check',
            targetCell: 'B1',
            prompt: 'Setelah rentang A2:C4 diblok, kolom manakah yang dijadikan sebagai kolom kunci pengurutan (Sort Key) untuk mencari setoran terbanyak?',
            expectedFormula: 'B',
            expectedAnswer: 'B',
            hint1: 'Perhatikan kolom mana yang memuat angka berat setoran sampah.',
            hint2: 'Kolom Setoran adalah kolom B.',
            hint3: 'Ketik huruf kolom: B'
          },
          {
            id: 'm4-q3',
            type: 'sync_check',
            targetCell: 'A2',
            prompt: 'Setelah diurutkan dari terbesar ke terkecil (Descending), jenis sampah apa yang berada di baris pertama (sel A2)?',
            expectedFormula: 'Kardus',
            expectedAnswer: 'Kardus',
            hint1: 'Bandingkan angka: 45 kg, 32 kg, dan 18 kg.',
            hint2: 'Kardus memiliki setoran tertinggi yaitu 45 kg.',
            hint3: 'Ketik: Kardus'
          }
        ]
      },
      modify: {
        title: 'Saring Data Tertentu (Filter)',
        description: 'Terapkan penyaringan untuk hanya menampilkan jenis sampah dengan setoran di atas 20 kg.'
      },
      exitTicket: [
        {
          id: 'et4-1',
          question: 'Seorang siswa hanya memblok kolom "Total" lalu menekan tombol Sort Descending. Apa akibat fatal terhadap data tabel?',
          options: [
            'Komputer akan mati mendadak',
            'Nilai Total terlepas dari baris aslinya sehingga pemilik data tertukar',
            'Data akan otomatis tersalin dua kali',
            'Tidak terjadi kesalahan apa pun'
          ],
          correct: 1
        },
        {
          id: 'et4-2',
          question: 'Urutan dari nilai TERBESAR menuju TERKECIL dalam istilah spreadsheet dinamakan ....',
          options: ['Sort Ascending (A ke Z)', 'Sort Descending (Z ke A)', 'Filter Otomatis', 'Data Freeze'],
          correct: 1
        },
        {
          id: 'et4-3',
          question: 'Tujuan utama fitur Filter (Penyaring) pada spreadsheet adalah ....',
          options: [
            'Menghapus baris yang tidak disukai secara permanen',
            'Menampilkan baris data tertentu yang memenuhi kriteria tanpa menghapus data lainnya',
            'Mengubah font tabel menjadi miring',
            'Menjumlahkan seluruh angka secara otomatis'
          ],
          correct: 1
        }
      ]
    },

    {
      id: 'misi-bonus',
      num: 5,
      isBonus: true,
      title: 'Misi Bonus: Laporan Bulanan Bank Sampah Adiwiyata',
      target: 'Tahap Cipta: Menggabungkan TP1, TP2, TP3, dan TP4 dalam Proyek Nyata',
      duration: '± 25 menit (Terbuka setelah menyelesaikan Modul 1 & 2)',
      badgeId: 'bonus-master',
      spark: {
        title: 'Tantangan Kader Hijau Adiwiyata!',
        story: 'Kepala Sekolah SMP Negeri 4 Surakarta menugaskanmu untuk menyusun laporan rekapitulasi Bank Sampah selama sebulan penuh. Gunakan semua kemahiranmu: hitung total akumulasi (SUM), cari rata-rata per minggu (AVERAGE), tentukan predikat Adiwiyata (IF), dan hitung kelas berprestasi (COUNTIF)!',
        quote: 'Selamat datang di puncak tantangan pengolahan data!'
      },
      observe: {
        title: 'Arsitektur Laporan Bulanan Bank Sampah',
        summary: 'Proyek ini menggabungkan seluruh fungsi yang telah kamu kuasai (SUM, AVERAGE, IF, dan COUNTIF).',
        formulaExamined: '=IF(F2>=120; "Bintang Adiwiyata"; "Kader Aktif")',
        anatomy: [
          { token: 'SUM', desc: 'Menghitung total bobot 4 minggu per kelas.', color: 'purple' },
          { token: 'AVERAGE', desc: 'Menghitung rata-rata mingguan.', color: 'indigo' },
          { token: 'IF', desc: 'Menentukan predikat: Bintang Adiwiyata (>= 120 kg) atau Kader Aktif.', color: 'emerald' },
          { token: 'COUNTIF', desc: 'Merekap jumlah kelas yang meraih bintang.', color: 'coral' }
        ]
      },
      imitate: {
        title: 'Lab Proyek Cipta: Rekap Bank Sampah Sebulan',
        instruction: 'Selesaikan 4 formula rekapitulasi pada tabel laporan bulanan di bawah ini.',
        tableData: {
          headers: ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G'],
          rows: [
            ['1', 'Kelas', 'M1', 'M2', 'M3', 'M4', 'Total', 'Predikat'],
            ['2', 'IX-A', '25', '30', '28', '35', '...', '...'],
            ['3', 'IX-B', '18', '22', '20', '24', '...', '...'],
            ['4', 'IX-C', '32', '35', '40', '38', '...', '...'],
            ['5', 'IX-D', '12', '15', '14', '16', '...', '...']
          ],
          cells: {
            A1: 'Kelas', B1: 'M1', C1: 'M2', D1: 'M3', E1: 'M4', F1: 'Total', G1: 'Predikat',
            A2: 'IX-A', B2: 25, C2: 30, D2: 28, E2: 35,
            A3: 'IX-B', B3: 18, C3: 22, D3: 20, E3: 24,
            A4: 'IX-C', B4: 32, C4: 35, D4: 40, E4: 38,
            A5: 'IX-D', B5: 12, C5: 15, D5: 14, E5: 16
          }
        },
        questions: [
          {
            id: 'mb-q1',
            targetCell: 'F2',
            prompt: 'Tulis rumus pada sel F2 untuk menjumlahkan setoran kelas IX-A dari Minggu 1 sampai Minggu 4 (B2:E2).',
            expectedFormula: '=SUM(B2:E2)',
            expectedValue: 118,
            hint1: 'Gunakan fungsi penjumlahan =SUM(...)',
            hint2: 'Rentang data ada pada baris 2 dari B sampai E.',
            hint3: 'Ketik persis: =SUM(B2:E2)'
          },
          {
            id: 'mb-q2',
            targetCell: 'F4',
            prompt: 'Tulis rumus pada sel F4 untuk menjumlahkan setoran kelas IX-C dari Minggu 1 sampai Minggu 4 (B4:E4).',
            expectedFormula: '=SUM(B4:E4)',
            expectedValue: 145,
            hint1: 'Data kelas IX-C ada di baris 4.',
            hint2: 'Rentang B4 sampai E4.',
            hint3: 'Ketik persis: =SUM(B4:E4)'
          },
          {
            id: 'mb-q3',
            targetCell: 'G4',
            prompt: 'Tulis rumus pada sel G4: jika Total F4 >= 120 tampilkan "Bintang Adiwiyata", selain itu "Kader Aktif".',
            expectedFormula: '=IF(F4>=120; "Bintang Adiwiyata"; "Kader Aktif")',
            expectedValue: 'Bintang Adiwiyata',
            hint1: 'Gunakan struktur fungsi IF: =IF(syarat; benar; salah).',
            hint2: 'Uji logikanya adalah F4>=120.',
            hint3: 'Ketik persis: =IF(F4>=120; "Bintang Adiwiyata"; "Kader Aktif")'
          },
          {
            id: 'mb-q4',
            targetCell: 'B7',
            prompt: 'Tulis rumus COUNTIF untuk menghitung berapa kelas yang berpredikat "Bintang Adiwiyata" di rentang G2:G5.',
            expectedFormula: '=COUNTIF(G2:G5; "Bintang Adiwiyata")',
            expectedValue: 1,
            hint1: 'Gunakan fungsi COUNTIF(rentang; kriteria).',
            hint2: 'Rentang adalah G2:G5 dan kriteria adalah "Bintang Adiwiyata".',
            hint3: 'Ketik persis: =COUNTIF(G2:G5; "Bintang Adiwiyata")'
          }
        ]
      },
      modify: {
        title: 'Simulasi Perubahan Bobot Laporan',
        description: 'Ubah setoran Minggu 4 kelas IX-A dari 35 kg menjadi 40 kg, sehingga Total IX-A menembus 123 kg dan otomatis naik predikat menjadi Bintang Adiwiyata!'
      },
      exitTicket: [
        {
          id: 'et5-1',
          question: 'Apa keunggulan mengombinasikan fungsi SUM dan fungsi IF dalam penyusunan laporan kegiatan sekolah?',
          options: [
            'Data diakumulasikan secara otomatis dan status penghargaan ditentukan secara objektif tanpa human error',
            'Hanya agar tabel terlihat penuh',
            'Membuat ukuran berkas spreadsheet menjadi lebih berat',
            'Tidak ada keunggulan khusus'
          ],
          correct: 0
        },
        {
          id: 'et5-2',
          question: 'Mengapa pemilahan jenis sampah di lingkungan sekolah Adiwiyata penting dicatat secara digital?',
          options: [
            'Memudahkan evaluasi tren pengurangan sampah dan transparansi hasil penjualan bank sampah',
            'Agar petugas bank sampah tidak perlu bekerja',
            'Untuk dipamerkan di media sosial saja',
            'Supaya buku tulis sekolah tidak habis'
          ],
          correct: 0
        },
        {
          id: 'et5-3',
          question: 'Bagaimana perasaanmu setelah berhasil menyusun laporan otomatis Bank Sampah ini?',
          options: [
            'Sangat bangga dan semakin paham pentingnya formula spreadsheet dalam kehidupan sehari-hari!',
            'Biasa saja',
            'Masih bingung',
            'Tidak tahu'
          ],
          correct: 0
        }
      ]
    }
  ],

  // Daftar Lencana (Badges) - Proposal Tabel 4.4
  badges: [
    {
      id: 'berani-salah',
      name: 'Berani Salah',
      icon: '🛡️',
      color: 'from-amber-400 to-orange-500',
      description: 'Berhasil menemukan jawaban benar setelah minimal satu kali percobaan keliru. Menghargai proses pantang menyerah!'
    },
    {
      id: 'teliti',
      name: 'Mata Elang Teliti',
      icon: '🎯',
      color: 'from-blue-400 to-indigo-600',
      description: 'Menjawab 3 soal berturut-turut dengan benar pada percobaan pertama.'
    },
    {
      id: 'penanya-santun',
      name: 'Penanya Santun',
      icon: '💌',
      color: 'from-emerald-400 to-teal-600',
      description: 'Mengirimkan minimal satu pertanyaan reflektif melalui Kotak Tanya Diam-diam.'
    },
    {
      id: 'tuntas-1',
      name: 'Penjelajah Sel',
      icon: '🗺️',
      color: 'from-indigo-400 to-purple-600',
      description: 'Menuntaskan Modul 1 (Kenali Tabelmu) dengan skor di atas 70.'
    },
    {
      id: 'tuntas-2',
      name: 'Pakar Rumus',
      icon: '⚡',
      color: 'from-cyan-400 to-blue-600',
      description: 'Menuntaskan Modul 2 (Rumus Pertamaku) dengan skor di atas 70.'
    },
    {
      id: 'tuntas-3',
      name: 'Master Logika',
      icon: '🧠',
      color: 'from-fuchsia-400 to-pink-600',
      description: 'Menuntaskan Modul 3 (Ambil Keputusan) dengan skor di atas 70.'
    },
    {
      id: 'tuntas-4',
      name: 'Penjaga Baris',
      icon: '⚖️',
      color: 'from-emerald-400 to-green-600',
      description: 'Menuntaskan Modul 4 (Rapikan Datamu) dengan skor di atas 70.'
    },
    {
      id: 'bonus-master',
      name: 'Pahlawan Adiwiyata',
      icon: '🌱',
      color: 'from-yellow-400 to-amber-600',
      description: 'Berhasil menyelesaikan Misi Bonus Laporan Bulanan Bank Sampah Adiwiyata!'
    }
  ],

  // Saved Classes / Kelas Tersimpan
  defaultClasses: [
    {
      code: '9A-ADW',
      name: 'Kelas IX-A (Adiwiyata)',
      school: 'SMP Negeri 4 Surakarta',
      teacher: 'Bapak M. Ansari Nurahmawan',
      activeMission: 'Modul 2 & Misi Bonus',
      studentCount: 32
    },
    {
      code: '9B-KOMP',
      name: 'Kelas IX-B (Lab Komputer 1)',
      school: 'SMP Negeri 4 Surakarta',
      teacher: 'Bapak M. Ansari Nurahmawan',
      activeMission: 'Modul 2: Rumus Pertamaku',
      studentCount: 30
    },
    {
      code: '9C-TIK',
      name: 'Kelas IX-C (Informatika TIK)',
      school: 'SMP Negeri 4 Surakarta',
      teacher: 'Bapak M. Ansari Nurahmawan',
      activeMission: 'Modul 1: Kenali Tabelmu',
      studentCount: 31
    },
    {
      code: '9D-RUMUS',
      name: 'Kelas IX-D (Reguler Pagi)',
      school: 'SMP Negeri 4 Surakarta',
      teacher: 'Bapak M. Ansari Nurahmawan',
      activeMission: 'Modul 3: Ambil Keputusan',
      studentCount: 32
    }
  ],

  // Objective Quests (Misi Berjenjang untuk Siswa)
  initialQuests: [
    {
      id: 'q-charter',
      title: 'Ikrar Piagam Belajar',
      category: 'Orientasi',
      description: 'Setujui 3 janji pada Piagam Belajar RuangRumus untuk menciptakan suasana belajar yang aman.',
      xp: 50,
      target: 1,
      current: 0,
      badgeReward: null,
      isCompleted: false,
      claimed: false
    },
    {
      id: 'q-diagnostic',
      title: 'Uji Cek Awal (5 Menit)',
      category: 'Diagnostik',
      description: 'Kerjakan tes diagnostik 5 butir soal untuk mengukur pemahaman awalmu.',
      xp: 100,
      target: 1,
      current: 0,
      badgeReward: null,
      isCompleted: false,
      claimed: false
    },
    {
      id: 'q-modul2-sum',
      title: 'Tuntaskan Penjumlahan Kertas Adiwiyata',
      category: 'Lab Rumus',
      description: 'Tulis rumus =SUM(B2:E2) dengan benar pada soal pertama Modul 2.',
      xp: 150,
      target: 1,
      current: 0,
      badgeReward: 'tuntas-2',
      isCompleted: false,
      claimed: false
    },
    {
      id: 'q-try-error',
      title: 'Berani Belajar Dari Kesalahan',
      category: 'Mindset',
      description: 'Lakukan percobaan rumus, perhatikan umpan balik koreksi, lalu perbaiki hingga benar.',
      xp: 120,
      target: 1,
      current: 0,
      badgeReward: 'berani-salah',
      isCompleted: false,
      claimed: false
    },
    {
      id: 'q-secret-question',
      title: 'Kirim Pertanyaan Diam-diam',
      category: 'Kolaborasi',
      description: 'Kirimkan minimal satu pertanyaan atau uneg-uneg secara anonim lewat fitur Tanya Diam-diam.',
      xp: 80,
      target: 1,
      current: 0,
      badgeReward: 'penanya-santun',
      isCompleted: false,
      claimed: false
    },
    {
      id: 'q-bonus-mission',
      title: 'Tuntaskan Kasus Bank Sampah Sebulan',
      category: 'Proyek Adiwiyata',
      description: 'Selesaikan tantangan terpadu Misi Bonus dan hasilkan laporan lengkap.',
      xp: 250,
      target: 1,
      current: 0,
      badgeReward: 'bonus-master',
      isCompleted: false,
      claimed: false
    }
  ],

  // Kartu Pengingat Rumus (Quick Reference Cheat Sheet)
  cheatSheet: [
    {
      title: 'Penjumlahan Seluruh Rentang',
      formula: '=SUM(sel_awal:sel_akhir)',
      example: '=SUM(B2:E2)',
      meaning: 'Menjumlahkan semua angka mulai dari sel B2 sampai sel E2.'
    },
    {
      title: 'Menghitung Rata-rata',
      formula: '=AVERAGE(sel_awal:sel_akhir)',
      example: '=AVERAGE(B2:E2)',
      meaning: 'Membagi jumlah total nilai dengan banyaknya sel yang berisi angka.'
    },
    {
      title: 'Mencari Nilai Tertinggi',
      formula: '=MAX(sel_awal:sel_akhir)',
      example: '=MAX(B2:E4)',
      meaning: 'Menampilkan angka paling besar di dalam rentang.'
    },
    {
      title: 'Mencari Nilai Terendah',
      formula: '=MIN(sel_awal:sel_akhir)',
      example: '=MIN(B2:E4)',
      meaning: 'Menampilkan angka paling kecil di dalam rentang.'
    },
    {
      title: 'Fungsi Keputusan Logika IF',
      formula: '=IF(syarat; "nilai_benar"; "nilai_salah")',
      example: '=IF(F2>=40; "Tercapai"; "Belum")',
      meaning: 'Jika syarat sel terpenuhi, tampilkan kata pertama. Jika tidak, tampilkan kata kedua.'
    },
    {
      title: 'Menghitung Sel Bersyarat (COUNTIF)',
      formula: '=COUNTIF(rentang; "kriteria")',
      example: '=COUNTIF(G2:G10; "Tercapai")',
      meaning: 'Menghitung berapa banyak baris yang isinya persis sama dengan kriteria.'
    }
  ]
};

// Export untuk browser dan Node test
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RuangRumusData;
} else if (typeof window !== 'undefined') {
  window.RuangRumusData = RuangRumusData;
}
