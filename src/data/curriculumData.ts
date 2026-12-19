import { BranchContent, QuizQuestion } from '../types/curriculum';

export const CENTER_NODE = {
  title: 'Rasio & Proporsi',
  subtitle: 'Perbandingan',
  cpInfo: 'CP Matematika Fase D · Elemen Bilangan · Kelas VII SMP',
  description:
    'Rasio membandingkan dua besaran, sedangkan proporsi menyatakan kesamaan dua rasio. Klik salah satu cabang warna untuk menjelajahi laboratorium interaktif.',
};

export const BRANCHES: BranchContent[] = [
  {
    id: 'ratio',
    orderLabel: 'Cabang 1',
    shortTitle: 'Konsep Rasio',
    title: 'Konsep Rasio',
    subtitle: 'Membandingkan dua besaran & menyederhanakan takaran',
    cpTag: 'Takaran & Satuan',
    bgClass: 'theme-bg-ratio',
    accentHex: '#059669',
    accentDarkHex: '#047857',
    buttonBg: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    buttonShadow: 'shadow-[0_4px_0_#047857]',
    nodeBg: 'bg-emerald-500',
    nodeBorder: 'border-emerald-700',
    formulaBoxBg: 'bg-emerald-50/90',
    formulaBoxBorder: 'border-emerald-200',
    summary:
      'Rasio adalah cara membandingkan dua besaran melalui pembagian, ditulis sebagai a : b atau a/b. Sebelum menyederhanakan rasio dua besaran sejenis, pastikan satuannya sudah sama terlebih dahulu. Rasio paling sederhana diperoleh dengan membagi kedua bilangan menggunakan FPB-nya.',
    formula: 'a : b  =  (a ÷ FPB) : (b ÷ FPB)',
    formulaLabel: 'Penyederhanaan Rasio',
    formulaNote: 'Untuk satuan berbeda (misalnya gelas : liter), tulis satuannya secara jelas agar tidak tertukar.',
    contextExample:
      'Dalam satu teko es sirup terdapat 300 mL air dan 100 mL sirup. Rasio air terhadap sirup adalah 300 : 100 = 3 : 1 (setiap 1 mL sirup dicampur 3 mL air).',
    subConcepts: [
      {
        id: 'ratio-same',
        label: 'Satuan Sama',
        detail: 'Contoh: 300 mL air : 100 mL sirup = 3 : 1',
      },
      {
        id: 'ratio-diff',
        label: 'Satuan Berbeda',
        detail: 'Contoh: 2 sendok gula per 1 gelas teh (2 : 1)',
      },
      {
        id: 'ratio-simplify',
        label: 'Penyederhanaan',
        detail: 'Bagi kedua suku dengan FPB hingga paling kecil',
      },
    ],
    misconception: {
      title: 'Hati-hati dengan Urutan & Satuan Berbeda!',
      commonMistakeTitle: 'Kesalahan Umum Siswa',
      commonMistake:
        'Langsung membandingkan angka tanpa menyamakan satuan, atau menukar urutan rasio yang ditanyakan.',
      mistakeExample: '200 mL sirup dibanding 1 liter air ditulis 200 : 1 (padahal 1 liter = 1.000 mL).',
      correctTitle: 'Cara Berpikir Benar',
      correctApproach:
        'Samakan satuan ke satuan terkecil terlebih dahulu, lalu bagi keduanya dengan FPB sesuai urutan kalimat soal.',
      correctExample: '200 mL : 1.000 mL = 1 : 5 (bukan 200 : 1 dan bukan 5 : 1 jika ditanya sirup : air).',
      tip: 'Selalu baca ulang: siapa disebut pertama, dialah yang ditulis di depan tanda titik dua (:).',
    },
    miniCheck: {
      prompt: 'Sebuah resep es jeruk mencampur 400 mL air dan 150 mL sari jeruk. Rasio paling sederhana sari jeruk terhadap air adalah…',
      options: ['8 : 3', '3 : 8', '4 : 1', '15 : 4'],
      correctIndex: 1,
      explanation: 'Urutannya sari jeruk : air = 150 : 400. FPB(150, 400) = 50, jadi (150 ÷ 50) : (400 ÷ 50) = 3 : 8.',
    },
  },
  {
    id: 'direct',
    orderLabel: 'Cabang 2',
    shortTitle: 'Senilai',
    title: 'Rasio Ekuivalen & Perbandingan Senilai',
    subtitle: 'Faktor pengali, nilai satuan, tabel proporsi & grafik garis lurus',
    cpTag: 'Grafik Naik Lurus',
    bgClass: 'theme-bg-direct',
    accentHex: '#0284c7',
    accentDarkHex: '#0369a1',
    buttonBg: 'bg-sky-500 hover:bg-sky-600 text-white',
    buttonShadow: 'shadow-[0_4px_0_#0369a1]',
    nodeBg: 'bg-sky-500',
    nodeBorder: 'border-sky-700',
    formulaBoxBg: 'bg-sky-50/90',
    formulaBoxBorder: 'border-sky-200',
    summary:
      'Dua rasio disebut ekuivalen jika keduanya dapat diperoleh dengan mengalikan atau membagi suku rasio dengan bilangan yang sama (faktor pengali k). Pada perbandingan senilai, ketika satu besaran bertambah, besaran lainnya ikut bertambah secara proporsional. Grafiknya berupa garis lurus yang selalu melewati titik asal (0, 0).',
    formula: 'y / x  =  k    ↔    y  =  k · x',
    formulaLabel: 'Konstanta Perbandingan Senilai',
    formulaNote: 'k adalah nilai satuan (misalnya harga per 1 gelas atau volume susu per 1 porsi).',
    contextExample:
      '1 gelas es kopi susu membutuhkan 150 mL susu. Untuk 4 gelas dibutuhkan 4 × 150 = 600 mL susu karena nilai satuannya tetap 150 mL/gelas.',
    subConcepts: [
      {
        id: 'direct-factor',
        label: 'Faktor Pengali (k)',
        detail: 'Kalikan atau bagi kedua besaran dengan angka yang sama',
      },
      {
        id: 'direct-unit',
        label: 'Nilai Satuan',
        detail: 'Hitung nilai untuk 1 unit (misal harga 1 buku)',
      },
      {
        id: 'direct-graph',
        label: 'Grafik Garis Lurus',
        detail: 'Titik-titiknya segaris dan mulai dari titik (0, 0)',
      },
    ],
    misconception: {
      title: 'Senilai Itu Dikali, Bukan Ditambah!',
      commonMistakeTitle: 'Kesalahan Umum Siswa',
      commonMistake:
        'Mengira rasio ekuivalen dibuat dengan menambah kedua suku dengan angka yang sama.',
      mistakeExample: 'Rasio 2 : 3 ditambah 2 pada kedua sisi menjadi 4 : 5 — ini salah karena 2/3 ≠ 4/5.',
      correctTitle: 'Cara Berpikir Benar',
      correctApproach:
        'Gunakan perkalian atau pembagian dengan faktor pengali yang sama untuk kedua sisi rasio.',
      correctExample: 'Rasio 2 : 3 dikali 2 menjadi 4 : 6 (benar! karena 4/6 = 2/3).',
      tip: 'Cek nilai y ÷ x pada setiap baris tabel. Jika hasilnya selalu sama, maka benar perbandingan senilai.',
    },
    miniCheck: {
      prompt: 'Harga 3 buku tulis adalah Rp18.000. Berapa harga 7 buku tulis yang sama?',
      options: ['Rp36.000', 'Rp42.000', 'Rp45.000', 'Rp54.000'],
      correctIndex: 1,
      explanation: 'Nilai satuan = Rp18.000 ÷ 3 = Rp6.000 per buku. Untuk 7 buku = 7 × Rp6.000 = Rp42.000.',
    },
  },
  {
    id: 'inverse',
    orderLabel: 'Cabang 3',
    shortTitle: 'Berbalik Nilai',
    title: 'Perbandingan Berbalik Nilai',
    subtitle: 'Kecepatan vs waktu, pekerja vs hari & kurva hiperbola',
    cpTag: 'Hubungan Terbalik',
    bgClass: 'theme-bg-inverse',
    accentHex: '#ea580c',
    accentDarkHex: '#c2410c',
    buttonBg: 'bg-orange-500 hover:bg-orange-600 text-white',
    buttonShadow: 'shadow-[0_4px_0_#c2410c]',
    nodeBg: 'bg-orange-500',
    nodeBorder: 'border-orange-700',
    formulaBoxBg: 'bg-orange-50/90',
    formulaBoxBorder: 'border-orange-200',
    summary:
      'Pada perbandingan berbalik nilai, saat satu besaran diperbesar, besaran lainnya justru mengecil secara terbalik agar hasil kalinya tetap konstan. Contoh klasiknya adalah kecepatan dengan waktu tempuh pada jarak tetap, serta jumlah pekerja dengan lama hari pengerjaan. Grafiknya berbentuk kurva melengkung (hiperbola) yang menurun dan tidak menyentuh sumbu.',
    formula: 'x · y  =  k    ↔    x₁ · y₁  =  x₂ · y₂',
    formulaLabel: 'Hasil Kali Konstan',
    formulaNote: 'k bisa berupa jarak total (km) atau total beban kerja (orang-hari).',
    contextExample:
      'Jarak rumah ke taman 120 km. Jika naik mobil 40 km/jam butuh 3 jam, tetapi jika 60 km/jam hanya butuh 2 jam (40 × 3 = 60 × 2 = 120).',
    subConcepts: [
      {
        id: 'inv-speed',
        label: 'Kecepatan vs Waktu',
        detail: 'Makin cepat melaju, waktu tempuh makin singkat',
      },
      {
        id: 'inv-worker',
        label: 'Pekerja vs Hari',
        detail: 'Makin banyak pekerja, pekerjaan makin cepat selesai',
      },
      {
        id: 'inv-curve',
        label: 'Kurva Hiperbola',
        detail: 'Melengkung turun, luas persegi panjang x · y tetap',
      },
    ],
    misconception: {
      title: 'Jebakan Umum: Mengira Semua Selalu Naik Bersama',
      commonMistakeTitle: 'Kesalahan Umum Siswa',
      commonMistake:
        'Menggunakan rumus senilai (perkalian silang) pada soal pekerja atau kecepatan sehingga hasilnya tidak masuk akal.',
      mistakeExample:
        '6 pekerja selesai 10 hari. Jika ditulis 12 pekerja = (12/6) × 10 = 20 hari. Masa makin ramai malah makin lama?',
      correctTitle: 'Cara Berpikir Benar',
      correctApproach:
        'Gunakan hasil kali tetap: total beban kerja = 6 × 10 = 60 orang-hari. Lalu bagi dengan jumlah pekerja baru.',
      correctExample: '12 pekerja → 60 ÷ 12 = 5 hari (jumlah pekerja ×2, maka waktu ÷2).',
      tip: 'Uji logika! Kalau satu besaran naik, tanya dirimu: seharusnya hasilnya makin besar atau makin kecil?',
    },
    miniCheck: {
      prompt: 'Sebuah pekerjaan pengecatan selesai dalam 12 hari oleh 4 orang. Jika dikerjakan 6 orang dengan kecepatan sama, berapa hari selesai?',
      options: ['6 hari', '8 hari', '10 hari', '18 hari'],
      correctIndex: 1,
      explanation: 'Beban kerja tetap = 4 × 12 = 48 orang-hari. Dengan 6 orang: 48 ÷ 6 = 8 hari.',
    },
  },
  {
    id: 'scale',
    orderLabel: 'Cabang 4',
    shortTitle: 'Skala & Laju',
    title: 'Skala & Laju Perubahan',
    subtitle: 'Skala denah/peta, jarak sebenarnya & laju perubahan rata-rata',
    cpTag: 'Peta & Perubahan',
    bgClass: 'theme-bg-scale',
    accentHex: '#7c3aed',
    accentDarkHex: '#6d28d9',
    buttonBg: 'bg-violet-500 hover:bg-violet-600 text-white',
    buttonShadow: 'shadow-[0_4px_0_#6d28d9]',
    nodeBg: 'bg-violet-500',
    nodeBorder: 'border-violet-700',
    formulaBoxBg: 'bg-violet-50/90',
    formulaBoxBorder: 'border-violet-200',
    summary:
      'Skala adalah perbandingan antara ukuran pada gambar/peta dengan ukuran sebenarnya dalam satuan yang sama (biasanya cm). Sementara itu, laju perubahan rata-rata mengukur seberapa cepat suatu besaran berubah terhadap besaran lain (seperti meter per detik atau liter per menit). Keduanya membantu kita membaca denah sekolah, peta wisata, hingga kecepatan perjalanan.',
    formula: 'Skala = JP : JS    |    Laju = Δy / Δx',
    formulaLabel: 'Skala Peta & Laju Rata-rata',
    formulaNote: '1 m = 100 cm dan 1 km = 100.000 cm. Selalu konversi satuan setelah menghitung.',
    contextExample:
      'Pada denah berskala 1 : 500, panjang lapangan 6 cm berarti ukuran sebenarnya 6 × 500 = 3.000 cm = 30 meter.',
    subConcepts: [
      {
        id: 'scale-map',
        label: 'Skala Peta / Denah',
        detail: '1 cm pada gambar mewakili n cm di dunia nyata',
      },
      {
        id: 'scale-convert',
        label: 'Konversi cm ↔ m ↔ km',
        detail: '100 cm = 1 m; 100.000 cm = 1 km',
      },
      {
        id: 'scale-rate',
        label: 'Laju Perubahan',
        detail: 'Perubahan nilai dibagi perubahan waktu (Δy / Δx)',
      },
    ],
    misconception: {
      title: 'Lupa Mengonversi Satuan & Mengira Skala Besar = Gambar Besar',
      commonMistakeTitle: 'Kesalahan Umum Siswa',
      commonMistake:
        'Menjawab jarak sebenarnya langsung dalam cm padahal soal meminta meter/km, atau salah mengira 1 : 100.000 lebih detail daripada 1 : 10.000.',
      mistakeExample: 'Skala 1 : 500 dan ukuran 4 cm dijawab "2.000 meter" (lupa membagi 100 cm/m).',
      correctTitle: 'Cara Berpikir Benar',
      correctApproach:
        'Hitung dahulu dalam cm (4 × 500 = 2.000 cm), lalu konversi: 2.000 ÷ 100 = 20 meter.',
      correctExample: 'Semakin besar penyebut skala (misal 1 : 100.000), semakin luas wilayahnya dan makin kecil tampilannya di peta.',
      tip: 'Ingat jembatan angka: cm ke m buang 2 nol (÷100), cm ke km buang 5 nol (÷100.000).',
    },
    miniCheck: {
      prompt: 'Jarak dua kota pada peta berskala 1 : 200.000 adalah 4 cm. Jarak sebenarnya kedua kota tersebut adalah…',
      options: ['0,8 km', '8 km', '80 km', '800 km'],
      correctIndex: 1,
      explanation: 'JS = 4 × 200.000 = 800.000 cm. Ubah ke km: 800.000 ÷ 100.000 = 8 km.',
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    branchId: 'ratio',
    contextTag: 'Konsep Rasio · Minuman Segar',
    question:
      'Untuk membuat jus melon segar di kantin sekolah, Raka mencampur 250 mL sirup melon dengan 1 liter air dingin. Rasio paling sederhana sirup melon terhadap air dingin adalah…',
    options: ['250 : 1', '1 : 4', '4 : 1', '1 : 25'],
    correctIndex: 1,
    steps: [
      'Samakan satuan terlebih dahulu: 1 liter air dingin = 1.000 mL.',
      'Tulis rasio sesuai urutan yang diminta (sirup : air) = 250 : 1.000.',
      'Cari FPB dari 250 dan 1.000, yaitu 250.',
      'Bagi kedua bilangan dengan 250 → (250 ÷ 250) : (1.000 ÷ 250) = 1 : 4.',
    ],
    keyTakeaway: 'Selalu samakan satuan sebelum menyederhanakan rasio.',
  },
  {
    id: 'q2',
    branchId: 'direct',
    contextTag: 'Perbandingan Senilai · Belanja',
    question:
      'Di koperasi siswa, harga 4 pak pensil warna adalah Rp48.000. Jika kelas VII-B ingin membeli 9 pak pensil warna yang sama, berapa total uang yang harus dibayar?',
    options: ['Rp96.000', 'Rp102.000', 'Rp108.000', 'Rp120.000'],
    correctIndex: 2,
    steps: [
      'Kenali jenis masalah: makin banyak pak dibeli, harga makin mahal → perbandingan senilai.',
      'Hitung nilai satuan (harga 1 pak) = Rp48.000 ÷ 4 = Rp12.000.',
      'Kalikan dengan jumlah pak baru: 9 × Rp12.000 = Rp108.000.',
    ],
    keyTakeaway: 'Mencari nilai satuan (untuk 1 unit) adalah cara tercepat pada perbandingan senilai.',
  },
  {
    id: 'q3',
    branchId: 'inverse',
    contextTag: 'Berbalik Nilai · Kerja Bakti',
    question:
      'Mempersiapkan panggung pentas seni membutuhkan waktu 15 hari jika dikerjakan oleh 4 anggota OSIS. Jika ketua OSIS menambah bantuan sehingga total ada 10 anggota yang bekerja sama cepat, panggung selesai dalam…',
    options: ['4 hari', '6 hari', '8 hari', '37,5 hari'],
    correctIndex: 1,
    steps: [
      'Kenali jenis masalah: makin banyak anggota OSIS, waktu selesai makin singkat → berbalik nilai.',
      'Hitung total beban kerja tetap = 4 anggota × 15 hari = 60 orang-hari.',
      'Bagi beban kerja dengan jumlah pekerja baru: 60 ÷ 10 = 6 hari.',
    ],
    keyTakeaway: 'Pada berbalik nilai, hasil kali kedua besaran (x · y) selalu konstan.',
  },
  {
    id: 'q4',
    branchId: 'scale',
    contextTag: 'Skala · Denah Sekolah',
    question:
      'Pada denah sekolah berskala 1 : 400, panjang ruang laboratorium IPA adalah 5 cm dan lebarnya 3 cm. Berapa panjang sebenarnya laboratorium tersebut dalam meter?',
    options: ['12 meter', '15 meter', '20 meter', '200 meter'],
    correctIndex: 2,
    steps: [
      'Gunakan rumus Jarak Sebenarnya (JS) = Jarak Peta × penyebut skala.',
      'Panjang sebenarnya (dalam cm) = 5 × 400 = 2.000 cm.',
      'Konversi dari cm ke meter (dibagi 100): 2.000 ÷ 100 = 20 meter.',
    ],
    keyTakeaway: 'Jangan lupa ubah cm ke meter (÷ 100) atau ke km (÷ 100.000).',
  },
  {
    id: 'q5',
    branchId: 'scale',
    contextTag: 'Laju Perubahan · Perjalanan',
    question:
      'Bus wisata berangkat pukul 08.00 dan pada pukul 08.30 telah menempuh jarak 30 km. Pada pukul 10.00 jarak tempuhnya tercatat 120 km. Berapa laju perubahan rata-rata (kecepatan rata-rata) bus dari pukul 08.30 hingga 10.00?',
    options: ['45 km/jam', '60 km/jam', '75 km/jam', '90 km/jam'],
    correctIndex: 1,
    steps: [
      'Hitung perubahan jarak (Δy) = 120 km − 30 km = 90 km.',
      'Hitung perubahan waktu (Δx) dari 08.30 ke 10.00 = 1,5 jam.',
      'Hitung laju perubahan rata-rata = Δy ÷ Δx = 90 ÷ 1,5 = 60 km/jam.',
    ],
    keyTakeaway: 'Laju perubahan rata-rata = selisih besaran dibagi selisih waktu.',
  },
];

export const OPTION_COLOR_STYLES = [
  {
    label: 'A',
    base: 'bg-sky-50 border-sky-300 text-slate-900 hover:bg-sky-100',
    badge: 'bg-sky-500 text-white',
    shadow: 'shadow-[0_3px_0_#0284c7]',
  },
  {
    label: 'B',
    base: 'bg-emerald-50 border-emerald-300 text-slate-900 hover:bg-emerald-100',
    badge: 'bg-emerald-500 text-white',
    shadow: 'shadow-[0_3px_0_#059669]',
  },
  {
    label: 'C',
    base: 'bg-orange-50 border-orange-300 text-slate-900 hover:bg-orange-100',
    badge: 'bg-orange-500 text-white',
    shadow: 'shadow-[0_3px_0_#ea580c]',
  },
  {
    label: 'D',
    base: 'bg-violet-50 border-violet-300 text-slate-900 hover:bg-violet-100',
    badge: 'bg-violet-500 text-white',
    shadow: 'shadow-[0_3px_0_#7c3aed]',
  },
];

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  if (x === 0) return y || 1;
  if (y === 0) return x || 1;
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x || 1;
}

export function formatIdNumber(val: number, maxDecimals = 2): string {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxDecimals,
  }).format(val);
}
