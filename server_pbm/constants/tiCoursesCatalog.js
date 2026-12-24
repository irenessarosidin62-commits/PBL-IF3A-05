// Daftar Mata Kuliah resmi Jurusan Teknik Informatika Politeknik Negeri Batam
// Urutan program studi dan urutan mata kuliah mengikuti dokumen kurikulum persis.

const TI_PRODIS = [
  'D3 Teknik Informatika',
  'D4 Teknologi Rekayasa Multimedia',
  'D3 Teknologi Geomatika',
  'D4 Animasi',
  'D4 Rekayasa Keamanan Siber',
  'D4 Teknologi Rekayasa Perangkat Lunak',
  'D4 Teknologi Permainan',
  'S2 Teknik Komputer',
];

const mk = (prodi, semester, code, name, sks, teori, praktik, description) => ({
  jurusan: 'Teknik Informatika',
  prodi,
  semester,
  code,
  name,
  sks,
  teori,
  praktik,
  description,
});

const TI_COURSES_BY_PRODI = {
  // 1. D3 Teknik Informatika (Total wajib 110 SKS: 56 teori, 54 praktik)
  'D3 Teknik Informatika': [
    // Semester 1
    mk('D3 Teknik Informatika', 1, 'IF101', 'Pengantar Proyek Perangkat Lunak', 2, 0, 2, 'Pengenalan profesi developer, etika, dan proyek aplikasi sederhana dalam tim'),
    mk('D3 Teknik Informatika', 1, 'IF102', 'Pengantar Teknologi Informasi', 3, 2, 1, 'Lingkup TI, computational thinking, algoritma dasar, dan pemecahan masalah'),
    mk('D3 Teknik Informatika', 1, 'IF103', 'Dasar Pemrograman Web', 3, 2, 1, 'HTML, CSS, JavaScript, PHP, CRUD dengan MySQL, dan autentikasi'),
    mk('D3 Teknik Informatika', 1, 'IF104', 'Dasar Pemrograman', 4, 2, 2, 'Algoritma, tipe data, percabangan, perulangan, struktur data, dan debugging'),
    mk('D3 Teknik Informatika', 1, 'IF105', 'Sistem Komputer', 3, 2, 1, 'Arsitektur komputer, sistem operasi, instalasi, dan perbaikan'),
    mk('D3 Teknik Informatika', 1, 'IF106', 'Matematika', 3, 3, 0, 'Himpunan, matriks, logika, aljabar Boolean, kombinatorial, dan graf'),
    mk('D3 Teknik Informatika', 1, 'PK2IF', 'Pendidikan Pancasila', 2, 2, 0, 'Penerapan nilai Pancasila, termasuk etika dan hukum di bidang TI'),
    // Semester 2
    mk('D3 Teknik Informatika', 2, 'IF207', 'Proyek Pembuatan Prototipe', 2, 0, 2, 'Proyek tim: analisis, desain, implementasi berbasis objek, dan pengujian'),
    mk('D3 Teknik Informatika', 2, 'IF208', 'Dasar Rekayasa Perangkat Lunak', 3, 2, 1, 'Konsep RPL, model proses, aktivitas pengembangan, dan dokumentasi'),
    mk('D3 Teknik Informatika', 2, 'IF209', 'Jaringan Komputer', 3, 2, 1, 'Protokol, IP dan subnetting, membangun jaringan, dan troubleshooting'),
    mk('D3 Teknik Informatika', 2, 'IF210', 'Pemrograman Web', 3, 2, 1, 'Pengembangan web lanjut menggunakan framework berbasis OOP'),
    mk('D3 Teknik Informatika', 2, 'IF211', 'Basis Data', 3, 2, 1, 'Pemodelan, normalisasi, SQL, dan pengenalan basis data non-relasional'),
    mk('D3 Teknik Informatika', 2, 'IF212', 'Pemrograman Berorientasi Objek', 3, 2, 1, 'Class, object, inheritance, polymorphism, encapsulation, dan abstraction'),
    mk('D3 Teknik Informatika', 2, 'IF213', 'Bahasa Inggris untuk Komunikasi', 3, 2, 1, 'Laporan dan presentasi proyek dalam bahasa Inggris'),
    // Semester 3
    mk('D3 Teknik Informatika', 3, 'IF314', 'Proyek Inovasi Agile', 3, 0, 3, 'Pengembangan produk secara iteratif bersama klien'),
    mk('D3 Teknik Informatika', 3, 'IF315', 'Rekayasa Perangkat Lunak Lanjut', 3, 2, 1, 'Analisis dan desain berorientasi objek dengan UML'),
    mk('D3 Teknik Informatika', 3, 'IF316', 'Mata Kuliah Pilihan 1', 4, 3, 1, 'Pembuatan aplikasi pilihan: web, mobile, IoT, atau AI'),
    mk('D3 Teknik Informatika', 3, 'IF317', 'Interaksi Manusia Komputer', 4, 3, 1, 'Desain UI/UX berpusat pada pengguna dan uji usability'),
    mk('D3 Teknik Informatika', 3, 'IF318', 'Statistika', 3, 3, 0, 'Pengumpulan, penyajian, dan analisis deskriptif data'),
    mk('D3 Teknik Informatika', 3, 'PK1IF', 'Pendidikan Agama', 2, 2, 0, 'Hakikat manusia, ajaran agama, dan etika'),
    mk('D3 Teknik Informatika', 3, 'PK3IF', 'Pendidikan Kewarganegaraan', 2, 2, 0, 'Kehidupan bernegara, demokrasi, dan studi kasus'),
    // Semester 4
    mk('D3 Teknik Informatika', 4, 'IF419', 'Proyek Perangkat Lunak Industri', 3, 1, 2, 'Proyek klien dengan praktik dan standar industri'),
    mk('D3 Teknik Informatika', 4, 'IF420', 'Mata Kuliah Pilihan 2', 4, 3, 1, 'Lanjutan Pilihan 1 dengan kompleksitas lebih tinggi'),
    mk('D3 Teknik Informatika', 4, 'IF421', 'Instalasi dan Perawatan Perangkat Lunak', 4, 2, 2, 'Server, virtualisasi, kontainer, cloud, CI/CD, dan keamanan'),
    mk('D3 Teknik Informatika', 4, 'IF422', 'Pengujian Perangkat Lunak', 3, 2, 1, 'Metode pengujian, kasus uji, otomasi, keamanan, dan kinerja'),
    mk('D3 Teknik Informatika', 4, 'IF423', 'Keselamatan dan Kesehatan Kerja', 2, 2, 0, 'Penerapan K3 di bidang informatika'),
    mk('D3 Teknik Informatika', 4, 'IF424', 'Bahasa Inggris untuk Bisnis', 3, 2, 1, 'Komunikasi kerja lisan dan tulisan, CV, email, dan presentasi'),
    mk('D3 Teknik Informatika', 4, 'PK4IF', 'Pendidikan Bahasa Indonesia', 2, 2, 0, 'Kaidah bahasa dan penulisan ilmiah'),
    // Semester 5
    mk('D3 Teknik Informatika', 5, 'IF525', 'Proposal Proyek Akhir', 4, 0, 4, 'Analisis masalah, kebutuhan, dan rancangan proyek akhir'),
    mk('D3 Teknik Informatika', 5, 'IF628', 'Magang Industri', 12, 0, 12, 'Pembelajaran melalui kerja di industri'),
    mk('D3 Teknik Informatika', 5, 'IF629', 'Etika Profesi Dunia Kerja', 2, 0, 2, 'Kode etik, HKI, UU ITE, privasi, dan keamanan'),
    mk('D3 Teknik Informatika', 5, 'IF630', 'Pelaporan Kerja', 2, 0, 2, 'Penyusunan laporan kerja yang jelas dan terstruktur'),
    // Semester 6
    mk('D3 Teknik Informatika', 6, 'IF627', 'Proyek Akhir', 6, 0, 6, 'Capstone project tim sampai produk digunakan'),
    mk('D3 Teknik Informatika', 6, 'IF526', 'Technopreneurship', 2, 2, 0, 'Kewirausahaan, inovasi, riset pasar, dan rencana bisnis'),
    // Merdeka Belajar (di luar 110 SKS wajib)
    mk('D3 Teknik Informatika', 5, 'MB2IF', 'Studi Independen (smt 5)', 20, 0, 20, 'Proyek kreatif atau ilmiah di luar kampus'),
    mk('D3 Teknik Informatika', 5, 'MB4IF', 'Proyek Kemanusiaan (smt 5)', 20, 0, 20, 'Kegiatan sosial bersama organisasi yang disetujui kampus'),
    mk('D3 Teknik Informatika', 5, 'MB6IF', 'Asistensi Mengajar (smt 5)', 20, 0, 20, 'Membantu mengajar di sekolah dasar dan menengah'),
    mk('D3 Teknik Informatika', 5, 'MB8IF', 'Pertukaran Mahasiswa (smt 5)', 20, 0, 20, 'Tidak ada deskripsi di dokumen'),
    mk('D3 Teknik Informatika', 6, 'MB1IF', 'Magang (smt 6)', 20, 0, 20, 'Magang kerja di industri'),
  ],

  // 2. D4 Teknologi Rekayasa Multimedia
  'D4 Teknologi Rekayasa Multimedia': [
    // Semester 1
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM101', 'Ide Kreatif', 4, 2, 2, 'Membangun ide dari pra hingga pasca produksi'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM102', 'Literasi Data', 3, 2, 1, 'Mencari informasi valid sebagai referensi proyek'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM103', 'Pengembangan Cerita', 3, 2, 1, 'Premis, karakter, alur, dan sinopsis'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM104', 'Komunikasi Visual', 2, 2, 0, 'Prinsip penyampaian pesan lewat karya visual'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM105', 'Kapita Selekta', 3, 2, 1, 'Genre cerita dan pemilihan media'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'TRM106', 'Komunikasi dan Teknik Presentasi', 3, 2, 1, 'Menyampaikan informasi dan presentasi efektif'),
    mk('D4 Teknologi Rekayasa Multimedia', 1, 'PK001TRM', 'Pendidikan Bahasa Indonesia', 2, 2, 0, 'Penulisan ilmiah, ejaan, dan daftar pustaka'),
    // Semester 2
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM207', 'Desain Grafis', 4, 2, 2, 'Teori, elemen, komposisi, dan layout'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM208', 'Tipografi', 3, 2, 1, 'Klasifikasi, anatomi, dan penerapan huruf'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM209', 'Teori Warna', 3, 2, 1, 'Klasifikasi, profil, dan psikologi warna'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM210', 'Fotografi', 3, 2, 1, 'Teknik fotografi digital dan penyuntingan foto'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM211', 'Budaya Visual', 2, 2, 0, 'Ciri visual antarmasa dan budaya'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM212', 'Manajemen Proyek', 2, 2, 0, 'Project brief, creative brief, dan analisis kebutuhan'),
    mk('D4 Teknologi Rekayasa Multimedia', 2, 'TRM213', 'Bahasa Inggris Umum', 2, 2, 0, 'Komunikasi lisan dan tulisan'),
    // Semester 3
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM314', 'Videografi', 4, 2, 2, 'Produksi video di lapangan atau studio'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM315', 'Penulisan Naskah', 3, 2, 1, 'Treatment dan naskah produksi'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM316', 'Konsep Visual', 3, 2, 1, 'Pengolahan dan penyampaian pesan visual'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM317', 'Papan Cerita', 3, 2, 1, 'Prinsip dan teknik storyboard'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM318', 'Penyuntingan Video', 3, 2, 1, 'Pascaproduksi video'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM319', 'Penyuntingan Suara', 3, 2, 1, 'Penyuntingan audio'),
    mk('D4 Teknologi Rekayasa Multimedia', 3, 'TRM320', 'Kesehatan dan Keselamatan Kerja', 2, 2, 0, 'K3 dan lingkungan dalam produksi multimedia'),
    // Semester 4
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM421', 'Animasi', 4, 2, 2, 'Produksi motion graphic'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM422', 'Visualisasi Digital 2D', 3, 2, 1, 'Aset layout, karakter, dan environment'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM423', 'Efek Visual', 3, 2, 1, 'Gerakan mekanik karakter dan objek'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM424', 'Efek Suara', 3, 2, 1, 'Efek suara untuk motion graphic'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM425', 'Matematika Multimedia', 2, 2, 0, 'Vektor, matriks, dan transformasi geometri'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'PK002TRM', 'Pendidikan Kewarganegaraan', 2, 2, 0, 'Pembentukan warga negara yang baik'),
    mk('D4 Teknologi Rekayasa Multimedia', 4, 'TRM426', 'Komunikasi Bahasa Inggris', 3, 2, 1, 'Komunikasi sehari-hari dan akademik'),
    // Semester 5
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM527', 'Penjenamaan', 4, 2, 2, 'Identitas visual merek'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM528', 'Penulisan Wara', 3, 2, 1, 'Narasi untuk penjenamaan'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM529', 'Media Digital Interaktif', 3, 2, 1, 'Media interaktif berbentuk web atau aplikasi'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM530', 'Desain Antar Muka', 3, 2, 1, 'Antarmuka web dan aplikasi'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM531', 'Desain Pengalaman Pengguna', 3, 2, 1, 'Perancangan dan pengujian UX'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM532', 'Tata Kelola Pameran', 3, 2, 1, 'Pelaksanaan pameran produk multimedia'),
    mk('D4 Teknologi Rekayasa Multimedia', 5, 'TRM533', 'Pengembangan Portofolio', 3, 2, 1, 'Portofolio profesional'),
    // Semester 6
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM634', 'Proyek Internal', 4, 2, 2, 'Prototipe dan riset untuk persoalan dari industri'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM635', 'Tata Kelola Pameran', 3, 2, 1, 'Memamerkan karya Proyek Internal'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM636', 'Pengembangan Portofolio', 3, 2, 1, 'Tidak tersedia di situs'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM637', 'Kewirausahaan', 3, 2, 1, 'Menyusun dan merealisasikan rencana usaha'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM638', 'Penulisan Karya Ilmiah', 2, 2, 0, 'Penulisan dan publikasi ilmiah'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'TRM639', 'Bahasa Inggris Dunia Kerja', 2, 2, 0, 'Email, rapat, CV, dan wawancara'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'PK003TRM', 'Pendidikan Agama', 2, 2, 0, 'Ketuhanan dan etika agama'),
    mk('D4 Teknologi Rekayasa Multimedia', 6, 'PK004TRM', 'Pendidikan Pancasila', 2, 2, 0, 'Penanaman nilai dasar dan kebangsaan'),
    // Semester 7
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'TRM740', 'Etika Profesi', 2, 2, 0, 'Etika dan profesionalitas saat magang'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'TRM742', 'Proposal Tugas Akhir', 4, 4, 0, 'Judul, pembimbing, seminar, dan bimbingan'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'MB001TRM', 'Magang Merdeka (pilihan)', 10, 0, 10, 'Belajar di tempat kerja'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'MB002TRM', 'Studi Independen (pilihan)', 10, 0, 10, 'Mewujudkan karya kreatif untuk lomba'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'MB003TRM', 'Proyek Kemanusiaan (pilihan)', 10, 0, 10, 'Program kemanusiaan sukarela'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'MB004TRM', 'Asistensi Mengajar (pilihan)', 10, 0, 10, 'Mengajar di satuan pendidikan'),
    mk('D4 Teknologi Rekayasa Multimedia', 7, 'MB005TRM', 'Pertukaran Pelajar (pilihan)', 10, 0, 10, 'Belajar lintas prodi atau kampus'),
    // Semester 8
    mk('D4 Teknologi Rekayasa Multimedia', 8, 'TRM842', 'Magang Industri', 10, 0, 10, 'Pengalaman kerja di industri'),
    mk('D4 Teknologi Rekayasa Multimedia', 8, 'TRM843', 'Pelaporan Kerja', 2, 2, 0, 'Rencana dan laporan kerja magang'),
    mk('D4 Teknologi Rekayasa Multimedia', 8, 'TRM844', 'Tugas Akhir', 6, 0, 8, 'Bimbingan, laporan, dan sidang'),
  ],

  // 3. D3 Teknologi Geomatika (Total wajib 110 SKS: 50 teori, 60 praktik)
  'D3 Teknologi Geomatika': [
    // Semester 1
    mk('D3 Teknologi Geomatika', 1, 'TG101', 'Pengantar Geomatika', 3, 1, 2, 'Konsep ilmu kebumian, geospasial, serta sistem koordinat, acuan, dan waktu'),
    mk('D3 Teknologi Geomatika', 1, 'TG102', 'Matematika Geodesi', 3, 2, 1, 'Matriks, fungsi, trigonometri, vektor, dan segitiga bola'),
    mk('D3 Teknologi Geomatika', 1, 'TG103', 'Teknologi Informasi', 2, 1, 1, 'Perangkat komputer dan pengolahan data di bidang geomatika'),
    mk('D3 Teknologi Geomatika', 1, 'TG104', 'Proyeksi Peta', 3, 2, 1, 'Datum, sistem proyeksi, UTM, dan konversi koordinat'),
    mk('D3 Teknologi Geomatika', 1, 'TG105', 'Survei Terestris Dasar', 4, 2, 2, 'Alat survei, pengukuran jarak, sudut, tinggi, dan poligon'),
    mk('D3 Teknologi Geomatika', 1, 'TG106', 'Keselamatan, Kesehatan Kerja & Lingkungan', 2, 2, 0, 'K3 dan lingkungan pada pekerjaan survei dan pemetaan'),
    mk('D3 Teknologi Geomatika', 1, 'PK1TG', 'Pendidikan Agama', 2, 2, 0, 'Penerapan konsep ketuhanan, akhlak, dan etos kerja'),
    // Semester 2
    mk('D3 Teknologi Geomatika', 2, 'TG208', 'Perancangan Proyek', 3, 1, 2, 'AutoCAD, kontur, pemodelan 3D, dan proyek PBL'),
    mk('D3 Teknologi Geomatika', 2, 'TG209', 'Fisika', 2, 2, 0, 'Pengukuran, gelombang, optik, gravitasi, dan fluida'),
    mk('D3 Teknologi Geomatika', 2, 'TG210', 'Survei Terestris Lanjut', 4, 2, 2, 'Peta topografi, profil, serta luas dan volume'),
    mk('D3 Teknologi Geomatika', 2, 'TG211', 'Statistika dan Hitung Perataan', 3, 2, 1, 'Statistik, teori kesalahan, dan kuadrat terkecil'),
    mk('D3 Teknologi Geomatika', 2, 'TG212', 'Kartografi', 3, 2, 1, 'Pembuatan dan penyajian informasi geospasial'),
    mk('D3 Teknologi Geomatika', 2, 'TG213', 'Survei GNSS', 3, 2, 1, 'Penentuan posisi, pengamatan, dan pengolahan data GNSS'),
    mk('D3 Teknologi Geomatika', 2, 'PK2TG', 'Pendidikan Pancasila', 2, 2, 0, 'Sejarah dan penerapan nilai Pancasila'),
    // Semester 3
    mk('D3 Teknologi Geomatika', 3, 'TG315', 'Teknologi Geomatika', 2, 0, 2, 'Analisis spasial dan manajemen proyek pemetaan'),
    mk('D3 Teknologi Geomatika', 3, 'TG316', 'Survei Hidrografi Dasar', 3, 2, 1, 'Alat hidrografi, pasang surut, kedalaman, dan peta laut'),
    mk('D3 Teknologi Geomatika', 3, 'TG317', 'Sistem Informasi Geografis', 3, 2, 1, 'Pengoperasian SIG, konversi, penyuntingan, dan analisis data'),
    mk('D3 Teknologi Geomatika', 3, 'TG318', 'Penginderaan Jauh', 3, 2, 1, 'Sistem, citra, serta pemrosesan data'),
    mk('D3 Teknologi Geomatika', 3, 'TG319', 'Basisdata Spasial', 3, 2, 1, 'Perancangan dan pengelolaan basis data spasial'),
    mk('D3 Teknologi Geomatika', 3, 'TG320', 'Fotogrametri', 3, 2, 1, 'Perencanaan dan pemetaan foto udara'),
    mk('D3 Teknologi Geomatika', 3, 'PK4TG', 'Bahasa Inggris Umum', 2, 2, 0, 'Penulisan, tata bahasa, kosakata, dan TOEIC'),
    mk('D3 Teknologi Geomatika', 3, 'PK5TG', 'Bahasa Indonesia', 2, 2, 0, 'Penulisan akademik'),
    // Semester 4
    mk('D3 Teknologi Geomatika', 4, 'TG423', 'Aplikasi Geomatika', 2, 0, 2, 'Pengelolaan proyek, sumber daya, dan risiko'),
    mk('D3 Teknologi Geomatika', 4, 'TG424', 'Oseanografi', 3, 2, 1, 'Arus, gelombang, pasang surut, dan data oseanografi'),
    mk('D3 Teknologi Geomatika', 4, 'TG425', 'Survei Hidrografi Lanjut', 3, 1, 2, 'Akustik, SONAR, batimetri, dan fitur dasar laut'),
    mk('D3 Teknologi Geomatika', 4, 'TG426', 'Survei Rekayasa', 3, 2, 1, 'Survei untuk konstruksi dan pertambangan'),
    mk('D3 Teknologi Geomatika', 4, 'TG427', 'Survei Kadastral', 2, 1, 1, 'Pengukuran dan pemetaan bidang tanah'),
    mk('D3 Teknologi Geomatika', 4, 'TG428', 'Pengelolaan Wilayah Pesisir', 2, 2, 0, 'Sumber daya, bencana, dan zonasi pesisir'),
    mk('D3 Teknologi Geomatika', 4, 'TG429', 'Sistem Informasi Geografis Lanjut', 3, 1, 2, 'Analisis jaringan, pengambilan keputusan, dan WebGIS'),
    mk('D3 Teknologi Geomatika', 4, 'PK7TG', 'Kewirausahaan', 2, 2, 0, 'Ide usaha, pendanaan, dan pemasaran'),
    // Semester 5
    mk('D3 Teknologi Geomatika', 5, 'TG533', 'Proposal Proyek Akhir', 4, 0, 4, 'Penyusunan proposal dengan bimbingan dosen'),
    mk('D3 Teknologi Geomatika', 5, 'TG637', 'Magang Industri', 12, 0, 12, 'Penerapan ilmu di dunia industri'),
    mk('D3 Teknologi Geomatika', 5, 'TG638', 'Etika Profesi Dunia Kerja', 2, 0, 2, 'Etika dan profesionalitas kerja'),
    mk('D3 Teknologi Geomatika', 5, 'TG639', 'Pelaporan Kerja', 2, 0, 2, 'Rencana, pelaksanaan, masalah, dan laporan kerja'),
    mk('D3 Teknologi Geomatika', 5, 'PK6TG', 'Bahasa Inggris Dunia Kerja', 2, 0, 2, 'CV, email, presentasi, dan rapat'),
    mk('D3 Teknologi Geomatika', 5, 'PK8TG', 'Pendidikan Kewarganegaraan', 2, 0, 2, 'Pembentukan warga negara yang baik'),
    // Semester 6
    mk('D3 Teknologi Geomatika', 6, 'TG636', 'Proyek Akhir', 6, 0, 6, 'Karya ilmiah sebagai syarat kelulusan'),
    mk('D3 Teknologi Geomatika', 6, 'MB1TG', 'Magang (pilihan)', 12, 0, 12, 'Praktik industri dalam skema MBKM'),
    mk('D3 Teknologi Geomatika', 6, 'MB2TG', 'Studi Independen (pilihan)', 3, 0, 3, 'Proyek mandiri di bidang geomatika'),
    mk('D3 Teknologi Geomatika', 6, 'MB3TG', 'Asistensi Mengajar (pilihan)', 3, 0, 3, 'Program, etika, pembimbingan, dan laporan mengajar'),
    mk('D3 Teknologi Geomatika', 6, 'MB4TG', 'Proyek Kemanusiaan (pilihan)', 3, 0, 3, 'Pelaksanaan dan pelaporan proyek kemanusiaan'),
    mk('D3 Teknologi Geomatika', 6, 'MB5TG', 'Aplikasi Kewirausahaan (pilihan)', 3, 0, 3, 'Mengembangkan ide menjadi usaha'),
  ],

  // 4. D4 Animasi
  'D4 Animasi': [
    // Semester 1
    mk('D4 Animasi', 1, 'AN101', 'Naskah Produksi Dasar', 3, 2, 1, 'Pengembangan ide cerita animasi'),
    mk('D4 Animasi', 1, 'AN102', 'Menggambar Dasar', 3, 2, 1, 'Gambar manual anatomi, benda, dan lingkungan'),
    mk('D4 Animasi', 1, 'AN103', 'Desain Elementer', 3, 2, 1, 'Prinsip, elemen, dan unsur dasar desain'),
    mk('D4 Animasi', 1, 'AN104', 'Pengantar Teknologi Informasi', 4, 3, 1, 'Prinsip dan komponen teknologi informasi'),
    mk('D4 Animasi', 1, 'AN105', 'Pengantar Animasi', 2, 2, 0, 'Pengertian, sejarah, dan prinsip animasi'),
    mk('D4 Animasi', 1, 'AN106', 'Ide Kreatif', 2, 2, 0, 'Menggali ide dari sisi seni dan teknologi'),
    mk('D4 Animasi', 1, 'MPK101AN', 'Pendidikan Agama', 3, 3, 0, 'Penerapan konsep ketuhanan'),
    mk('D4 Animasi', 1, 'MPK102AN', 'Olahraga', 2, 1, 1, 'Konsep olahraga dan gaya hidup sehat'),
    // Semester 2
    mk('D4 Animasi', 2, 'AN207', 'Naskah Produksi Lanjut', 3, 2, 1, 'Skenario final dan visualisasi konsep'),
    mk('D4 Animasi', 2, 'AN208', 'Menggambar Lanjut', 3, 2, 1, 'Lanjutan Menggambar Dasar'),
    mk('D4 Animasi', 2, 'AN209', 'Desain Grafis', 3, 2, 1, 'Produksi media promosi'),
    mk('D4 Animasi', 2, 'AN210', 'Fotografi', 3, 2, 1, 'Kamera, studio, dan pencahayaan'),
    mk('D4 Animasi', 2, 'AN211', 'Fisika', 2, 2, 0, 'Besaran, vektor, kecepatan, dan fluida'),
    mk('D4 Animasi', 2, 'AN212', 'Animasi 2D', 3, 2, 1, 'Animasi tradisional dengan perangkat lunak 2D'),
    mk('D4 Animasi', 2, 'AN213', 'Budaya Visual', 2, 2, 0, 'Fenomena budaya dalam seni dan desain'),
    mk('D4 Animasi', 2, 'MPK204AN', 'Bahasa Indonesia', 3, 3, 0, 'Penulisan akademik'),
    // Semester 3
    mk('D4 Animasi', 3, 'AN315', 'Pemodelan 3D Dasar', 3, 2, 1, 'Model 3D humanoid sesuai topologi'),
    mk('D4 Animasi', 3, 'AN316', 'Mekanika Gerak Digital', 3, 2, 1, 'Rigging dan skinning'),
    mk('D4 Animasi', 3, 'AN317', 'Desain Karakter', 3, 2, 1, 'Konsep dan visual karakter'),
    mk('D4 Animasi', 3, 'AN318', 'Matematika Diskrit', 2, 2, 0, 'Himpunan, fungsi, matriks, dan logika'),
    mk('D4 Animasi', 3, 'AN319', 'Konsep Seni', 2, 2, 0, 'Rancangan visual film animasi'),
    mk('D4 Animasi', 3, 'AN320', 'Pemodelan Tanah Liat', 3, 2, 1, 'Model manual dengan tanah liat'),
    // Semester 4
    mk('D4 Animasi', 4, 'AN427', 'Penyuntingan Suara', 3, 2, 1, 'Produksi materi audio'),
    mk('D4 Animasi', 4, 'MPK203AN', 'Bahasa Inggris', 2, 2, 0, 'Menyimak, berbicara, membaca, dan menulis'),
    mk('D4 Animasi', 4, 'AN322', 'Pertukaran Pelajar', 3, 2, 1, 'Belajar di luar struktur prodi'),
    mk('D4 Animasi', 4, 'AN423', 'Pemodelan 3D Lanjut', 3, 2, 1, 'Objek, hard surface, dan environment 3D'),
    mk('D4 Animasi', 4, 'AN424', 'Tekstur dan Bayangan', 3, 2, 1, 'Pemberian tekstur pada model 3D'),
    mk('D4 Animasi', 4, 'AN425', 'Animasi 3D Dasar', 3, 2, 1, 'Animasi sederhana objek humanoid'),
    mk('D4 Animasi', 4, 'AN428', 'Kapita Selekta', 6, 4, 2, 'Sistem dan teknologi di dunia animasi'),
    mk('D4 Animasi', 4, 'AN322', 'Sinematografi', 3, 2, 1, 'Kamera, framing, dan durasi gambar'),
    mk('D4 Animasi', 4, 'AN321', 'Kewirausahaan', 4, 3, 1, 'Rencana usaha dan pemasaran'),
    // Semester 5
    mk('D4 Animasi', 5, 'AN529', 'Efek Visual', 3, 2, 1, 'Efek khusus dengan CG/CGI'),
    mk('D4 Animasi', 5, 'AN530', 'Digital Compositing', 3, 2, 1, 'Layout, lighting, koreksi warna, dan render'),
    mk('D4 Animasi', 5, 'AN531', 'Animasi 3D Lanjut', 4, 2, 2, 'Akting karakter dalam animasi 3D'),
    mk('D4 Animasi', 5, 'AN532', 'Proyek Internal', 10, 6, 4, 'Proyek studi kasus dengan animasi'),
    mk('D4 Animasi', 5, 'AN426', 'Manajemen Produksi Animasi', 3, 3, 0, 'Pengelolaan proses produksi animasi'),
    // Semester 6
    mk('D4 Animasi', 6, 'AN633', 'Kesehatan dan Keselamatan Kerja', 2, 2, 0, 'Peraturan dan prinsip K3'),
    mk('D4 Animasi', 6, 'MPK006AN', 'Kewarganegaraan', 3, 3, 0, 'Pancasila, politik, HAM, dan kewarganegaraan'),
    mk('D4 Animasi', 6, 'MPK007AN', 'Pancasila', 3, 3, 0, 'Sejarah, filsafat, dan penerapan Pancasila'),
    mk('D4 Animasi', 6, 'MPK005AN', 'Komunikasi Bahasa Inggris', 1, 0, 1, 'Percakapan sehari-hari'),
    mk('D4 Animasi', 6, 'AN634', 'Magang Proyek Industri', 8, 0, 8, 'Belajar langsung di tempat kerja'),
    mk('D4 Animasi', 6, 'AN840', 'Penulisan Karya Ilmiah', 2, 2, 0, 'Penulisan dan publikasi ilmiah'),
    // Semester 7
    mk('D4 Animasi', 7, 'AN737', 'Etika Profesi Dunia Kerja', 3, 3, 0, 'Etika, profesionalitas, dan komunikasi kerja'),
    mk('D4 Animasi', 7, 'AN734', 'Pelaporan Kerja', 2, 1, 1, 'Rencana, pelaksanaan, dan laporan kerja'),
    mk('D4 Animasi', 7, 'AN736', 'Magang Industri', 8, 0, 8, 'Pengenalan industri dan aktivitas kerja'),
    // Semester 8 dan mata kuliah tambahan
    mk('D4 Animasi', 8, 'AN839', 'Tugas Akhir', 10, 4, 6, 'Proposal, bimbingan, dan penyelesaian tugas akhir'),
    mk('D4 Animasi', 8, 'AN838', 'Matematika Statistik', 3, 2, 1, 'Pengambilan dan visualisasi data'),
    mk('D4 Animasi', 8, 'MPK008AN', 'Menulis Bahasa Inggris', 1, 0, 1, 'Bahasa Inggris untuk konteks kerja'),
    mk('D4 Animasi', 8, 'AN737', 'Asistensi Mengajar', 3, 0, 3, 'Membantu mengajar di satuan pendidikan'),
    mk('D4 Animasi', 8, 'AN738', 'Proyek Kemanusiaan', 3, 0, 3, 'Kegiatan kemanusiaan'),
    mk('D4 Animasi', 8, 'AN739', 'Riset Terapan', 3, 0, 3, 'Menjalankan riset terapan'),
    mk('D4 Animasi', 8, 'AN740', 'Wirausaha Mandiri', 3, 0, 3, 'Pengembangan usaha mahasiswa'),
  ],

  // 5. D4 Rekayasa Keamanan Siber
  'D4 Rekayasa Keamanan Siber': [
    // Semester 1
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS111', 'Algoritma dan Pemrograman', 3, 2, 1, 'Computational thinking, algoritma, percabangan, perulangan, array, dan fungsi'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS112', 'Dasar Keamanan Siber', 3, 3, 0, 'Keamanan informasi, standar, ancaman, dan risiko'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS113', 'Fisika Dasar', 3, 3, 0, 'Pengukuran, vektor, gerak, dan listrik'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS114', 'Kalkulus', 3, 3, 0, 'Bilangan real, matriks, fungsi, limit, turunan, dan integral'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS115', 'Literasi Data', 3, 2, 1, 'Basis data relasional, NoSQL, SQL, dan risiko keamanan data'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'RKS116', 'Organisasi dan Arsitektur Komputer', 3, 2, 1, 'Komponen komputer, CPU, input-output, dan set instruksi'),
    mk('D4 Rekayasa Keamanan Siber', 1, 'MPK004RKS', 'Pendidikan Bahasa Indonesia', 2, 2, 0, 'Penulisan akademik'),
    // Semester 2
    mk('D4 Rekayasa Keamanan Siber', 2, 'RKS211', 'Jaringan Komputer', 4, 3, 1, 'Protokol, TCP/IP, subnetting, routing, dan simulasi jaringan'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'RKS212', 'Manajemen Risiko Keamanan Siber', 3, 2, 1, 'Identifikasi, penilaian, dan pengendalian risiko siber'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'RKS213', 'Matematika Diskrit', 3, 3, 0, 'Aljabar Boolean, teori bilangan, kombinatorial, graf, dan pohon'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'RKS214', 'Sistem Operasi', 3, 2, 1, 'Administrasi Linux, shell script, hak akses, dan keamanan dasar'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'RKS215', 'Struktur Data', 3, 2, 1, 'Array, stack, queue, linked list, tree, dan graf'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'MPK002RKS', 'Pendidikan Pancasila', 2, 2, 0, 'Sejarah dan penerapan nilai Pancasila'),
    mk('D4 Rekayasa Keamanan Siber', 2, 'MPK003RKS', 'Pendidikan Kewarganegaraan', 2, 2, 0, 'Demokrasi, HAM, hukum, dan ketahanan nasional'),
    // Semester 3
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS321', 'Administrasi Sistem Komputer', 3, 2, 1, 'Manajemen user, backup, dan layanan server'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS322', 'Hukum dan Etika Keamanan Siber', 2, 2, 0, 'Hukum TI, etika siber, dan cybercrime'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS323', 'Interkoneksi Jaringan', 3, 2, 1, 'Switching, VLAN, routing dinamis, ACL, NAT, dan WLAN'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS324', 'Keamanan Basis Data', 4, 3, 1, 'Kontrol akses dan audit keamanan basis data'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS325', 'Kriptografi Terapan', 4, 3, 1, 'Algoritma klasik dan modern, hash, dan tanda tangan digital'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'RKS326', 'Pemrograman Berorientasi Objek', 3, 2, 1, 'OOP pada web dan penanganan celah keamanannya'),
    mk('D4 Rekayasa Keamanan Siber', 3, 'MKU001RKS', 'Pendidikan Olahraga', 1, 0, 1, 'Kebugaran dan praktik olahraga'),
    // Semester 4
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS421', 'Arsitektur Keamanan', 3, 2, 1, 'Perancangan arsitektur logis, fisik, dan komponen'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS422', 'Keamanan Jaringan', 3, 2, 1, 'Teknik serangan jaringan dan cara mengamankannya'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS423', 'Keamanan Komputasi Awan', 3, 2, 1, 'Arsitektur dan pengamanan layanan cloud'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS424', 'Manajemen Proyek', 3, 2, 1, 'Lingkup, waktu, biaya, dan risiko proyek siber'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS425', 'Pemrograman dan Penilaian Keamanan', 4, 3, 1, 'Penilaian keamanan dengan OWASP atau standar ISO'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'RKS426', 'Komunikasi Bahasa Inggris', 2, 2, 0, 'Komunikasi lisan dan tulisan'),
    mk('D4 Rekayasa Keamanan Siber', 4, 'MPK001RKS', 'Pendidikan Agama', 2, 2, 0, 'Pengamalan ajaran agama dalam kehidupan dan profesi'),
    // Semester 5
    mk('D4 Rekayasa Keamanan Siber', 5, 'RKS531', 'Keamanan Perangkat Bergerak', 3, 2, 1, 'Keamanan aplikasi dan komunikasi perangkat mobile'),
    mk('D4 Rekayasa Keamanan Siber', 5, 'RKS532', 'Keamanan Pengembangan Perangkat Lunak', 4, 3, 1, 'Secure software life cycle dan pencegahan celah kode'),
    mk('D4 Rekayasa Keamanan Siber', 5, 'RKS533', 'Metodologi Penelitian', 2, 2, 0, 'Studi pustaka, metode, dan etika riset'),
    mk('D4 Rekayasa Keamanan Siber', 5, 'RKS537', 'Kewirausahaan', 2, 2, 0, 'Rencana usaha, inovasi, dan pemasaran digital'),
    mk('D4 Rekayasa Keamanan Siber', 5, 'RKS843', 'Forensik Siber', 3, 2, 1, 'Akuisisi dan investigasi bukti digital'),
    mk('D4 Rekayasa Keamanan Siber', 5, 'MKU002RKS', 'Bahasa Inggris Umum', 3, 2, 1, 'Bahasa Inggris untuk situasi tempat kerja'),
    // Semester 6
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS631', 'Kapita Selekta', 3, 2, 1, 'Teknologi terbaru di bidang keamanan siber'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS641', 'Audit dan Kebijakan Keamanan Siber', 3, 2, 1, 'Proses, etika, dan alat audit keamanan'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS536', 'Kesehatan dan Keselamatan Kerja', 2, 2, 0, 'Prinsip dan peraturan K3'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS642', 'Keamanan Sistem Siber-Fisik', 3, 2, 1, 'Keamanan IoT dan sistem siber-fisik'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS534', 'Manajemen Keberlanjutan Bisnis', 3, 2, 1, 'Analisis dampak, backup, dan pemulihan bencana'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS535', 'Probabilitas dan Statistika', 3, 3, 0, 'Peluang, distribusi, dan uji hipotesis'),
    mk('D4 Rekayasa Keamanan Siber', 6, 'RKS635', 'Proyek Keamanan Siber', 3, 0, 3, 'Proyek tim menghasilkan prototipe atau laporan riset'),
    // Semester 7
    mk('D4 Rekayasa Keamanan Siber', 7, 'RKS741', 'Proposal Tugas Akhir', 4, 0, 4, 'Pemilihan topik, analisis, dan perancangan'),
    mk('D4 Rekayasa Keamanan Siber', 7, 'RKS742', 'Etika Profesi Dunia Kerja', 2, 0, 2, 'Etika dan profesionalitas bidang TI'),
    mk('D4 Rekayasa Keamanan Siber', 7, 'RKS743', 'Magang Industri', 14, 0, 0, 'Pengenalan dan aktivitas kerja di industri'),
    mk('D4 Rekayasa Keamanan Siber', 7, 'MKU004', 'Bahasa Inggris Dunia Kerja', 2, 0, 2, 'CV, email, presentasi, dan rapat'),
    mk('D4 Rekayasa Keamanan Siber', 7, 'RKS744', 'Pelaporan Kerja', 2, 0, 2, 'Penyusunan laporan kerja'),
    // Semester 8
    mk('D4 Rekayasa Keamanan Siber', 8, 'RKS845', 'Tugas Akhir', 6, 0, 6, 'Implementasi, analisis hasil, dan kesimpulan'),
    mk('D4 Rekayasa Keamanan Siber', 8, 'RKS844', 'Penulisan Karya Ilmiah', 2, 0, 2, 'Penulisan dan pengiriman artikel ilmiah'),
    mk('D4 Rekayasa Keamanan Siber', 8, 'MB101RKS', 'Magang Merdeka', 10, 0, 10, 'Tidak ada deskripsi di situs'),
  ],

  // 6. D4 Teknologi Rekayasa Perangkat Lunak (Total 147 SKS, 46 mata kuliah)
  'D4 Teknologi Rekayasa Perangkat Lunak': [
    // Semester 1
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'PK001RPL', 'Pendidikan Agama', 2, 2, 0, 'Hakikat manusia dan ajaran agama'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL101', 'Pengantar Rekayasa Perangkat Lunak', 3, 2, 1, 'Aktivitas, model proses, manajemen, dan dokumentasi perangkat lunak'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL102', 'Algoritma dan Pemrograman', 3, 2, 1, 'Logika algoritma, percabangan, perulangan, array, dan fungsi'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL103', 'Matematika Diskrit', 3, 3, 0, 'Himpunan, matriks, logika, kombinatorial, dan graf'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL104', 'Analisis dan Spesifikasi Kebutuhan Perangkat Lunak', 3, 2, 1, 'Analisis kebutuhan dan dokumen spesifikasinya'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL105', 'Pemrograman Berbasis Web', 4, 2, 2, 'HTML, CSS, JavaScript, PHP, dan MySQL'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 1, 'RPL106', 'Pengantar Basis Data', 3, 2, 1, 'Pemodelan data, relasional, dan SQL'),
    // Semester 2
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'PK002RPL', 'Pendidikan Bahasa Indonesia', 2, 2, 0, 'Penulisan akademik'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL207', 'Statistika', 2, 2, 0, 'Pengumpulan, penyajian, dan analisis deskriptif data'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL208', 'Struktur Data', 3, 2, 1, 'Stack, queue, linked list, graf, dan tree'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL209', 'Pengantar Manajemen Proyek', 3, 1, 2, 'Scope, rencana, timeline, dan komunikasi proyek'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL210', 'Perancangan Perangkat Lunak', 3, 2, 1, 'Analisis dan perancangan berbasis objek'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL211', 'Pemrograman Berorientasi Objek', 4, 2, 2, 'OOP pada web dengan framework MVC'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 2, 'RPL212', 'Pemrograman Basis Data', 3, 2, 1, 'Manipulasi data dengan SQL tingkat lanjut'),
    // Semester 3
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL313', 'Administrasi Sistem Komputer', 3, 2, 1, 'Instalasi, konfigurasi, dan administrasi sistem serta jaringan'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL314', 'Fisika Dasar', 3, 3, 0, 'Konsep fisika sederhana untuk rekayasa perangkat lunak'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL315', 'Interaksi Manusia Komputer', 3, 2, 1, 'Desain antarmuka berpusat pada pengguna dan UX'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL316', 'Pengujian Perangkat Lunak', 3, 3, 0, 'Teknik, alat, dan strategi pengujian'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL317', 'Pemrograman Perangkat Bergerak', 3, 2, 1, 'Aplikasi Android dengan database lokal dan server'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL318', 'Keamanan Basis Data', 3, 2, 1, 'Kontrol akses, audit, dan model keamanan'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 3, 'RPL319', 'Proyek Pengembangan Aplikasi Mobile', 3, 0, 3, 'Pengelolaan proyek aplikasi mobile'),
    // Semester 4
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL420', 'Kalkulus', 2, 2, 0, 'Fungsi, limit, turunan, dan integral'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL421', 'Kecerdasan Buatan', 3, 2, 1, 'Metode AI dan penerapannya'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL422', 'Pemeliharaan Perangkat Lunak', 2, 2, 0, 'Debugging, kontrol versi, dan strategi pemeliharaan'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL423', 'Keamanan Perangkat Lunak', 3, 2, 1, 'Secure SDLC dan pengurangan kerentanan'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL424', 'Pemrograman Perangkat Keras', 4, 2, 2, 'Antarmuka perangkat keras dan perangkat lunak'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL425', 'Bahasa Inggris Umum', 2, 2, 0, 'Bahasa Inggris untuk situasi tempat kerja'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 4, 'RPL426', 'Proyek Pengembangan Aplikasi IoT', 3, 0, 3, 'Pengelolaan proyek aplikasi IoT'),
    // Semester 5
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'PK005RPL', 'Pendidikan Pancasila', 2, 2, 0, 'Nilai Pancasila di era digital'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'RPL527', 'Kecerdasan Bisnis', 3, 2, 1, 'Business Intelligence, data mining, dan visualisasi'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'RPL528', 'Pengembangan Startup Digital', 3, 2, 1, 'Pola pikir founder, inovasi, dan peluang pasar'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'RPL529', 'Manajemen Proyek Perangkat Lunak', 4, 1, 3, 'Waterfall, agile, Scrum, dan Kanban'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'RPL530', 'Keselamatan dan Kesehatan Kerja', 2, 2, 0, 'K3 di bidang informatika'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 5, 'RPL531', 'Proyek Inovasi Agile', 4, 0, 4, 'Pengelolaan proyek pengembangan aplikasi'),
    // Semester 6
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'PK006RPL', 'Pendidikan Kewarganegaraan', 2, 2, 0, 'Ideologi, politik, HAM, dan demokrasi'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'RPL632', 'Menulis Bahasa Inggris', 2, 2, 0, 'Penulisan ilmiah dalam bahasa Inggris'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'RPL633', 'Metodologi Penelitian', 3, 3, 0, 'Topik, pertanyaan, studi pustaka, dan metode riset'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'RPL634', 'Kapita Selekta', 3, 0, 3, 'Teknologi terbaru rekayasa perangkat lunak'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'RPL635', 'Kewirausahaan', 3, 3, 0, 'Rencana usaha, inovasi, dan pemasaran digital'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 6, 'RPL636', 'Proyek Perangkat Lunak Industri', 4, 0, 4, 'Pengelolaan proyek aplikasi industri'),
    // Semester 7
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 7, 'RPL737', 'Proposal Tugas Akhir', 4, 0, 0, 'Masalah, kajian pustaka, metodologi, dan rancangan awal'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 7, 'RPL738', 'Penulisan Karya Ilmiah', 3, 0, 3, 'Penulisan dan publikasi ilmiah'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 7, 'RPL739', 'Magang Industri', 12, 0, 12, 'Proyek atau produk di lingkungan industri'),
    // Semester 8
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 8, 'RPL840', 'Pelaporan Kerja', 3, 0, 3, 'Penyusunan laporan kerja yang akurat'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 8, 'RPL841', 'Etika Profesi Dunia Kerja', 3, 0, 3, 'Etika, profesionalitas, dan komunikasi kerja'),
    mk('D4 Teknologi Rekayasa Perangkat Lunak', 8, 'RPL842', 'Tugas Akhir', 6, 0, 0, 'Penyelesaian masalah kompleks secara mandiri'),
  ],

  // 7. D4 Teknologi Permainan
  'D4 Teknologi Permainan': [
    // Semester 1
    mk('D4 Teknologi Permainan', 1, 'TP101', 'Ide Kreatif', 4, 2, 2, 'Konsep permainan non-digital'),
    mk('D4 Teknologi Permainan', 1, 'TP102', 'Pengantar Gim', 2, 2, 0, 'Sejarah, tren, dan industri gim'),
    mk('D4 Teknologi Permainan', 1, 'TP103', 'Gamifikasi', 3, 2, 1, 'Desain dan penerapan gamifikasi'),
    mk('D4 Teknologi Permainan', 1, 'TP104', 'Desain Multimedia', 3, 2, 1, 'Teks, gambar, suara, video, dan animasi untuk gim'),
    mk('D4 Teknologi Permainan', 1, 'TP105', 'Matematika', 2, 2, 0, 'Aljabar, trigonometri, dan geometri untuk gim'),
    mk('D4 Teknologi Permainan', 1, 'TP106', 'Teknik Presentasi dan Komunikasi', 3, 0, 3, 'Penyampaian informasi dan presentasi efektif'),
    mk('D4 Teknologi Permainan', 1, 'PK001TP', 'Pendidikan Bahasa Indonesia', 2, 2, 0, 'Penulisan ilmiah dan ejaan'),
    // Semester 2
    mk('D4 Teknologi Permainan', 2, 'TP201', 'Desain Gim', 5, 2, 3, 'Perancangan gim dan Game Design Document'),
    mk('D4 Teknologi Permainan', 2, 'TP202', 'Naskah Produksi Gim', 3, 2, 1, 'Cerita, karakter, plot, dan dialog'),
    mk('D4 Teknologi Permainan', 2, 'TP203', 'Desain Antarmuka dan Pengalaman Pengguna', 3, 2, 1, 'Riset pemain, prototipe UI/UX, dan pengujian'),
    mk('D4 Teknologi Permainan', 2, 'TP204', 'Mekanika Gim', 3, 2, 1, 'Aturan, struktur, dan mekanika gim'),
    mk('D4 Teknologi Permainan', 2, 'TP205', 'Logika Gim', 3, 2, 1, 'Logika gameplay, level, interaksi, dan cerita'),
    mk('D4 Teknologi Permainan', 2, 'PK002TP', 'Pendidikan Agama', 2, 2, 0, 'Ketuhanan dan etika agama'),
    // Semester 3
    mk('D4 Teknologi Permainan', 3, 'TP301', 'Proyek Gim 2D', 4, 0, 4, 'Pengembangan dan manajemen proyek gim 2D'),
    mk('D4 Teknologi Permainan', 3, 'TP302', 'Aset Gim 2D', 3, 2, 1, 'Karakter, lingkungan, dan objek 2D'),
    mk('D4 Teknologi Permainan', 3, 'TP303', 'Manajemen Proyek', 2, 2, 0, 'Project brief, creative brief, dan analisis kebutuhan'),
    mk('D4 Teknologi Permainan', 3, 'TP304', 'Pemrograman Berorientasi Objek', 4, 2, 2, 'Konsep OOP dalam pengembangan gim'),
    mk('D4 Teknologi Permainan', 3, 'TP306', 'Desain Suara Gim', 3, 2, 1, 'Perekaman, efek suara, dan foley'),
    mk('D4 Teknologi Permainan', 3, 'TP305', 'Fisika', 2, 2, 0, 'Gerak, gaya, energi, dan tumbukan'),
    mk('D4 Teknologi Permainan', 3, 'PK003TP', 'Bahasa Inggris Umum', 2, 2, 0, 'Menyimak, berbicara, membaca, dan menulis'),
    // Semester 4
    mk('D4 Teknologi Permainan', 4, 'TP401', 'Proyek Gim 3D', 4, 0, 4, 'Pembuatan gim 3D'),
    mk('D4 Teknologi Permainan', 4, 'TP402', 'Pemrograman Gim', 4, 2, 2, 'Algoritma, grafika, fisika, dan AI dalam gim'),
    mk('D4 Teknologi Permainan', 4, 'TP403', 'Aset Gim 3D', 3, 2, 1, 'Pembuatan dan implementasi aset 3D'),
    mk('D4 Teknologi Permainan', 4, 'TP404', 'Efek Visual', 3, 2, 1, 'Partikel, shader, dan simulasi fisik'),
    mk('D4 Teknologi Permainan', 4, 'TP405', 'Desain Gim Lanjutan', 2, 2, 0, 'Desain level dan mekanika gim 3D yang kompleks'),
    mk('D4 Teknologi Permainan', 4, 'TP406', 'Komunikasi Bahasa Inggris', 2, 2, 0, 'Percakapan dan presentasi'),
    mk('D4 Teknologi Permainan', 4, 'PK004TP', 'Pendidikan Pancasila', 2, 2, 0, 'Nilai dasar dan kebangsaan'),
    // Semester 5
    mk('D4 Teknologi Permainan', 5, 'TP501', 'Proyek Gim XR', 4, 0, 4, 'Proyek gim Extended Reality hingga publikasi'),
    mk('D4 Teknologi Permainan', 5, 'TP502', 'Kecerdasan Buatan', 3, 2, 1, 'Teknik AI dalam permainan'),
    mk('D4 Teknologi Permainan', 5, 'TP503', 'Realitas Maya', 3, 2, 1, 'Desain pengalaman VR'),
    mk('D4 Teknologi Permainan', 5, 'TP504', 'Realitas Berimbuh', 3, 2, 1, 'Pengembangan aplikasi AR'),
    mk('D4 Teknologi Permainan', 5, 'TP505', 'Penyuntingan Video', 3, 2, 1, 'Pembuatan cutscene sinematik'),
    mk('D4 Teknologi Permainan', 5, 'TP506', 'Teknopreneur Gim', 2, 2, 0, 'Kewirausahaan di industri gim'),
    mk('D4 Teknologi Permainan', 5, 'PK005TP', 'Pendidikan Kewarganegaraan', 2, 2, 0, 'Pembentukan warga negara yang baik'),
    // Semester 6
    mk('D4 Teknologi Permainan', 6, 'TP601', 'Proyek Gim Multipemain', 4, 0, 4, 'Perancangan dan pengelolaan gim multipemain'),
    mk('D4 Teknologi Permainan', 6, 'TP602', 'Pengujian Gim', 3, 2, 1, 'Strategi, kasus uji, dan analisis hasil'),
    mk('D4 Teknologi Permainan', 6, 'TP603', 'Manajemen Server', 3, 2, 1, 'Menghubungkan gim ke server dan mengolah datanya'),
    mk('D4 Teknologi Permainan', 6, 'TP604', 'Keamanan Gim', 3, 2, 1, 'Pencegahan serangan dan kecurangan'),
    mk('D4 Teknologi Permainan', 6, 'TP605', 'Metode Penelitian', 2, 2, 0, 'Metode riset dan analisis data'),
    mk('D4 Teknologi Permainan', 6, 'TP606', 'Portofolio', 3, 0, 3, 'Penyusunan portofolio (di situs tertulis animasi 2D)'),
    mk('D4 Teknologi Permainan', 6, 'TP607', 'K3 dan Lingkungan', 2, 2, 0, 'Prinsip dan peraturan K3'),
    mk('D4 Teknologi Permainan', 6, 'MB001TP', 'Studi Independen (pilihan)', 10, 0, 10, 'Eksplorasi topik di luar kurikulum'),
    mk('D4 Teknologi Permainan', 6, 'MB002TP', 'Asistensi Mengajar (pilihan)', 10, 0, 10, 'Membantu proses pengajaran'),
    mk('D4 Teknologi Permainan', 6, 'MB003TP', 'Pertukaran Pelajar (pilihan)', 10, 0, 10, 'Kuliah di lembaga lain di luar negeri'),
    // Semester 7
    mk('D4 Teknologi Permainan', 7, 'TP701', 'Magang Industri', 20, 0, 20, 'Pengalaman dan kedisiplinan kerja di industri'),
    mk('D4 Teknologi Permainan', 7, 'MB004TP', 'Kegiatan Wirausaha (pilihan)', 10, 0, 10, 'Deskripsi belum terbaca dari situs'),
    // Semester 8
    mk('D4 Teknologi Permainan', 8, 'TP801', 'Tugas Akhir', 8, 0, 8, 'Deskripsi belum terbaca dari situs'),
    mk('D4 Teknologi Permainan', 8, 'MB005TP', 'Magang Merdeka Belajar (pilihan)', 10, 0, 10, 'Deskripsi belum terbaca dari situs'),
  ],

  // 8. S2 Teknik Komputer (Total 54 SKS)
  'S2 Teknik Komputer': [
    // Semester 1
    mk('S2 Teknik Komputer', 1, 'TKO101', 'Kecerdasan Buatan', 4, 3, 1, 'AI untuk sistem terbenam'),
    mk('S2 Teknik Komputer', 1, 'TKO102', 'Penggalian Data', 4, 3, 1, 'Pengolahan dan analisis data dari sistem terbenam'),
    mk('S2 Teknik Komputer', 1, 'TKO103', 'Pemrograman Lanjut', 4, 3, 1, 'Pemrograman real-time untuk mikrokontroler'),
    mk('S2 Teknik Komputer', 1, 'TKO104', 'Analisis dan Desain Sistem', 5, 4, 1, 'Perancangan embedded system'),
    mk('S2 Teknik Komputer', 1, 'TKO105', 'Metodologi Penelitian', 3, 3, 0, 'Metode kuantitatif, kualitatif, dan penulisan tesis'),
    // Semester 2
    mk('S2 Teknik Komputer', 2, 'TKO201', 'Pengolahan Sinyal Digital', 4, 3, 1, 'Sampling, Fourier, transformasi Z, dan filter'),
    mk('S2 Teknik Komputer', 2, 'TKO202', 'Teknologi dan Aplikasi Sensor', 4, 3, 1, 'Jenis sensor dan penerapannya'),
    mk('S2 Teknik Komputer', 2, 'TKO203', 'Keamanan Web & Mobile', 4, 3, 1, 'Pengamanan antarmuka web dan mobile perangkat terbenam'),
    mk('S2 Teknik Komputer', 2, 'TKO204', 'Proposal Thesis', 4, 1, 3, 'Penyusunan proposal penelitian'),
    mk('S2 Teknik Komputer', 2, 'TKO205', 'Seminar Proposal', 3, 0, 3, 'Presentasi proposal'),
    // Semester 3
    mk('S2 Teknik Komputer', 3, 'TKO301', 'Penulisan Karya Ilmiah', 3, 2, 1, 'Format dan penulisan ilmiah'),
    mk('S2 Teknik Komputer', 3, 'TKO302', 'Progress Thesis', 3, 0, 3, 'Pengerjaan dan presentasi kemajuan tesis'),
    // Semester 4
    mk('S2 Teknik Komputer', 4, 'TKO401', 'Thesis', 6, 0, 6, 'Penelitian dan penulisan tesis'),
    mk('S2 Teknik Komputer', 4, 'TKO402', 'Seminar Akhir', 3, 0, 12, 'Presentasi dan ujian tesis'),
  ],
};

const TI_ALL_COURSES = TI_PRODIS.flatMap(
  (prodi, prodiIdx) =>
    (TI_COURSES_BY_PRODI[prodi] || []).map((course, courseIdx) => ({
      ...course,
      sortOrder: prodiIdx * 100 + courseIdx + 1,
    }))
);

module.exports = { TI_PRODIS, TI_COURSES_BY_PRODI, TI_ALL_COURSES };
