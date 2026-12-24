// Daftar SDM resmi Jurusan Teknik Mesin Politeknik Negeri Batam

const PRODI_NORMALIZE_MAP = {
  'Teknik Mesin': 'D3 Teknik Mesin',
  'Teknik Perawatan Pesawat Udara': 'D3 Teknik Perawatan Pesawat Udara',
  'Teknologi Rekayasa Konstruksi Perkapalan': 'D4 Teknologi Rekayasa Konstruksi Perkapalan',
  'Teknologi Rekayasa Pengelasan dan Fabrikasi': 'D4 Teknologi Rekayasa Pengelasan dan Fabrikasi',
  'Teknologi Rekayasa Metalurgi': 'D4 Teknologi Rekayasa Metalurgi',
  'Program Profesi Insinyur': 'Program Profesi Insinyur (PSPPI)',
};

const ROLE_NORMALIZE_MAP = {
  'Dosen Praktisi': 'Dosen',
  'Koordinator Lab': 'Laboran',
};

const normalizeTmProdi = (raw) => {
  const clean = String(raw || '').replace(/\u00A0/g, ' ').trim();
  if (!clean || clean === '-') return null;
  return PRODI_NORMALIZE_MAP[clean] || clean;
};

const sdm = (no, name, nip, email, rawRole, jabatan, prodi) => {
  const cleanRole = ROLE_NORMALIZE_MAP[rawRole] || rawRole;
  const cleanNip = String(nip || '-').replace(/\u00A0/g, ' ').trim() || '-';
  const cleanEmail = String(email || '').replace(/\u00A0/g, ' ').trim();
  const cleanJabatan = String(jabatan || '').replace(/\u00A0/g, ' ').trim();

  return {
    no,
    role: cleanRole,
    nip: cleanNip,
    nik: cleanNip === '-' ? null : cleanNip,
    username: null,
    name: String(name || '').replace(/\u00A0/g, ' ').trim(),
    email: cleanEmail,
    jurusan: 'Teknik Mesin',
    prodi: normalizeTmProdi(prodi),
    unit: cleanRole === 'Tata Usaha' ? 'Jurusan Teknik Mesin' : cleanJabatan,
    jabatan: cleanJabatan,
    status: 'Aktif',
    hasCompetencyRecord: 0,
  };
};

const TM_USERS = [
  // Sheet: Dosen (No 1 - 71)
  sdm(1, 'Ir. Ari Wibowo, S.T., M.Eng.', '114125', 'ariwibowo@polibatam.ac.id', 'Kajur', 'Ketua Jurusan Teknik Mesin', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(2, 'Roza Puspita, S.Pd., M.Hum.', '117191', 'roza@polibatam.ac.id', 'Sekjur', 'Sekretaris I Jurusan Teknik Mesin', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(3, 'Nurul Ulfah, S.Si., M.T.', '119228', 'nurululfah@polibatam.ac.id', 'Sekjur', 'Sekretaris II Jurusan Teknik Mesin', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(4, 'Ir. Benny Haddli Irawan, S.Tr., M.T., IPM., ASEAN Eng., CIOMP.', '115134', 'benny@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknik Mesin', 'Teknik Mesin'),
  sdm(5, 'Ir. Lalu Giat Juangsa Putra, S.T., M.T.', '116166', 'lalugiat@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknik Perawatan Pesawat Udara', 'Teknik Perawatan Pesawat Udara'),
  sdm(6, 'Ir. Naufal Abdurrahman Prasetyo, S.T., M.T., IPM.', '115132', 'abdurrahman@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Konstruksi Perkapalan', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(7, 'Nurul Laili Arifin, S.S.T., M.T.', '115139', 'laili@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Pengelasan dan Fabrikasi', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(8, 'Ir. Adhe Aryswan, S.Pd., M.Si.', '119225', 'adhearyswan@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Metalurgi', 'Teknologi Rekayasa Metalurgi'),
  sdm(9, 'Ir. Oktavianto Gustin, S.T., M.T., IPM.', '115138', 'oktavianto@polibatam.ac.id', 'KPS', 'Koordinator Program Profesi Insinyur', 'Program Profesi Insinyur'),
  sdm(10, 'Ninda Hardina Batubara, S.Pd., M.Si.', '122266', 'ninda@polibatam.ac.id', 'Koordinator Lab', 'Koordinator Laboratorium', 'Teknologi Rekayasa Metalurgi'),
  sdm(11, 'Nur Fitria Pujo Leksonowati, S.S.T., M.Sc.', '117172', 'nurfitriapujo@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Keselamatan', 'Teknik Mesin'),
  sdm(12, 'Nurman Pamungkas, S.T., M.T.', '111083', 'nurman@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(13, 'Ir. Budi Baharudin, S.T., M.T.', '111084', 'budi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(14, 'Wowo Rossbandrio, Dipl.-Ing.', '112088', 'wowo@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(15, 'Ir. Rahman Hakim, S.T., M.Sc., IPM., ASEAN Eng.', '112089', 'hakim@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(16, 'Ir. Fedia Restu, S.T., M.Sc.', '112091', 'fedia@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(17, 'Dr. Widodo, S.T., M.T.', '112095', 'widodo@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(18, 'Ir. Cahyo Budi Nugroho, S.T., M.Sc.', '113097', 'cahyo@polibatam.ac.id', 'Dosen', 'Dosen', 'Program Profesi Insinyur'),
  sdm(19, 'Mufti Fathonah Muvariz, S.T., M.Eng.', '113101', 'mufti@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(20, 'Nidia Yuniarsih, S.T., M.T.', '113102', 'nidia@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(21, 'Dr. Muhammad Hasan Albana, S.Pd., M.T.', '113108', 'hasan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(22, 'Ir. Hendra Saputra, S.T., M.Eng.', '114120', 'hendrasaputra@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(23, 'Nugroho Pratomo Ariyanto, S.T., M.Sc.', '114123', 'nugroho@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(24, 'Ir. Sapto Wiratno Satoto, S.T., M.T., IPM.', '114126', 'sapto@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(25, 'Andrew William Patria Mantik, S.T.', '115150', 'andrew@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(26, 'Ir. Ihsan Saputra, S.T., M.T.', '115153', 'ihsan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(27, 'Ir. Hanifah Widiastuti, S.T., Ph.D.', '117169', 'hanifah@polibatam.ac.id', 'Dosen', 'Dosen', 'Program Profesi Insinyur'),
  sdm(28, 'Mutiarani, S.T., M.Sc.', '117171', 'mutiarani@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(29, 'Dr.Eng. Rizky Pratama Hudhajanto, S.S.T., M.T.', '117177', 'rizkypratama@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(30, 'Domi Kamsyah, S.T., M.T.', '117178', 'domi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(31, 'James Siregar, S.Si., M.T.', '117181', 'james@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(32, 'Mega Gemala, S.T., M.Si.', '119226', 'megagemala@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(33, 'Annisa Fyona, S.K.M., M.K.K.K.', '119227', 'annisafyona@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(34, 'Ir. Aulia Fajrin, S.T., M.Sc.', '119229', 'auliafajrin@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(35, 'Tian Havwini, S.Si., M.A.', '119231', 'tianhavwini@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(36, 'Nurul Fadilah, S.Pd., M.Pd.', '119233', 'nurulfadilah@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(37, 'Ita Wijayanti, S.T.P., M.Sc.', '119236', 'ita.wijayanti@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(38, 'Budiman, S.T., M.M.', '120239', 'budiman@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(39, 'Ir. Muhammad Andi Nova, S.T., M.Sc.', '120244', 'andinova@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(40, 'Hendra Butar Butar, S.Pd., M.T.', '122254', 'hendrabutarbutar@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(41, 'Meilani Mandhalena Manurung, S.T., M.T.', '122263', 'meilani@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(42, 'Adi Syahputra Purba, S.Pd., M.Si.', '122268', 'adipurba@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(43, 'Windy Stefani, S.T., M.Eng.', '122269', 'windy@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(44, 'Mohamad Alif Dzulfiqar, S.T., M.T.', '122273', 'mohamadalif@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(45, 'Veryawan Nanda Perkasa, S.T., M.Han.', '123291', 'veryawan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(46, 'Nur Rafia Dija, S.Tr.T., M.T.', '124301', 'dija@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(47, 'Muhammad Irsyad Saihilmi, S.T., B.Eng., M.T., M.Sc.', '124304', 'saihilmi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(48, 'Yusuf Nurhuda, S.S.T., M.T.', '124323', 'yusufnurhuda@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(49, 'Novebriantika, S.T., M.T.', '124325', 'novebriantika@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(50, 'Kms M. Avrieldi, S.Pd., M.Pd.T.', '125332', 'avrieldi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(51, 'Meschac Timothee Silalahi, S.T., M.T.', '125333', 'timothee@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(52, 'Tiwi Gustria Ningsih, S.Pd., M.Han.', '125334', 'tiwi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(53, 'Ebeng Sugondo, S.T., M.T.', '125335', 'ebeng@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(54, 'Yosef Adicita, S.Fil., M.Sc.', '125338', 'yosef.adicita@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(55, 'Darti Purnama Sari, S.Pd., M.Pd.', '125344', 'darti@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(56, 'Haposan Vincentius Manalu, S.T., M.Sc.', '125345', 'haposan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(57, 'Ifti Luthviana Dewi, S.Pd., Gr., M.Pd.', '125347', 'ifti@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(58, 'Insan Kamil, S.Pd., M.Pd.', '125348', 'insan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mesin'),
  sdm(59, 'Oki Setiawan, S.T., M.Eng.', '125353', 'oki@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(60, 'Siti Adriani, S.Si., MAdvMatEng.', '125358', 'sitiadriani@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(61, 'Popi Sasniati, S.Si., M.Sc.', '125368', 'popi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Metalurgi'),
  sdm(62, 'Dr. Ir. Priyono Eko Sanyoto, S.T., DEA., IPU.', '201001', 'eko.sanyoto@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Perawatan Pesawat Udara'),
  sdm(63, 'Gatot Subiyono, S.Si.T., M.M.', '115146', 'gatot@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(64, 'Sutarto, S.Si.T., M.M.', '115147', 'sutarto@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(65, 'Agustinus Herwien Gunawan', '117184', 'herwien@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(66, 'Moeljanto, S.T., M.M.', '118209', 'mulyanto@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(67, 'Lilik Suharyanto', '118210', 'lilik@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(68, 'Mochamad Yuyun, A.Md., S.E.', '120238', 'yuyun@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(69, 'Ananta Setiadi, S.T.', '121245', 'ananta@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(70, 'I Ketut Udayana', '121247', 'ketut@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),
  sdm(71, 'Mohamad Ade Rahayu Sofyan, S.T.', '124327', 'mohamad.ade@polibatam.ac.id', 'Dosen Praktisi', 'Dosen Praktisi', 'Teknik Perawatan Pesawat Udara'),

  // Sheet: Laboran dan TU (No 1 - 23)
  sdm(72, 'Ir. Chandra Defta Rusdwinanto', '209072', 'chandra@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(73, 'Ir. Muhammad Ismail', '209073', 'ismail@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Perawatan Pesawat Udara'),
  sdm(74, 'Sriyanto', '211102', 'sriyanto@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Metalurgi'),
  sdm(75, 'Randy Saputra', '214177', 'randy@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(76, 'Gawan Sagoro', '214198', 'gawan@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(77, 'Muliawan Nur Abiyad', '216242', 'muliawan@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(78, 'Yogantara', '217271', 'yogantara@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(79, 'Abulija Maskarai', '217272', 'abu@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(80, 'Asrafi', '217275', 'asrafi@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(81, 'Kholilur Rahman', '221324', 'kholilurrahman@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(82, 'Billi Aldin Sumadireja', '221326', 'billi@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Perawatan Pesawat Udara'),
  sdm(83, 'Mendritfa Fadly', '222334', 'mendritfa@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Konstruksi Perkapalan'),
  sdm(84, 'Yattawuri Arinta Timur', '222335', 'yattawuri@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Perawatan Pesawat Udara'),
  sdm(85, 'Wissesa', '222339', 'wissesa@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(86, 'Fajar Dwi Nuryanto', '224351', 'fajar@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Pengelasan dan Fabrikasi'),
  sdm(87, 'Khollilah Nuraini', '225358', 'khollilah@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Metalurgi'),
  sdm(88, 'Miranda Saputra', '225360', 'miranda@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Perawatan Pesawat Udara'),
  sdm(89, 'Rizky Aditya Subekti', '225363', 'rizkyaditya@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mesin'),
  sdm(90, 'Lavita Indriani Br. Ginting', '225366', 'lavita@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Metalurgi'),
  sdm(91, 'Nabila Ayu Saputri', '225368', 'nabila@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Perawatan Pesawat Udara'),
  sdm(92, 'Didik Winarko', '210085', 'tu-ms@polibatam.ac.id, didik@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknik Mesin'),
  sdm(93, 'Fanny Risqika', '218286', 'tu-kp@polibatam.ac.id, fanny@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknik Mesin'),
  sdm(94, 'Putra Ibrahim', '322351', 'tu-ms@polibatam.ac.id, putra@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknik Mesin'),
];

module.exports = { TM_USERS, normalizeTmProdi };
