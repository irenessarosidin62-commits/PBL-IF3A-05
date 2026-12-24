// Daftar SDM resmi Jurusan Teknik Elektro Politeknik Negeri Batam

const PRODI_NORMALIZE_MAP = {
  'Teknik Elektronika Manufaktur': 'D3 Teknik Elektronika Manufaktur',
  'Teknologi Rekayasa Elektronika': 'D4 Teknologi Rekayasa Elektronika',
  'Teknik Instrumentasi': 'D3 Teknik Instrumentasi',
  'Teknik Mekatronika': 'D4 Teknik Mekatronika',
  'Teknologi Rekayasa Pembangkit Energi': 'D4 Teknologi Rekayasa Pembangkit Energi',
  'Teknologi Rekayasa Robotika': 'D4 Teknologi Rekayasa Robotika',
};

const ROLE_NORMALIZE_MAP = {
  'Koordinator Lab': 'Laboran',
};

const normalizeTeProdi = (raw) => {
  const clean = String(raw || '').replace(/\u00A0/g, ' ').trim();
  if (!clean || clean === '-') return null;
  return PRODI_NORMALIZE_MAP[clean] || clean;
};

const sdm = (no, name, nip, email, rawRole, jabatan, prodi, fallbackKey = '') => {
  const cleanRole = ROLE_NORMALIZE_MAP[rawRole] || rawRole;
  const rawNip = String(nip || '').replace(/\u00A0/g, ' ').trim();
  const cleanEmail = String(email || '').replace(/\u00A0/g, ' ').trim();
  const cleanJabatan = String(jabatan || '').replace(/\u00A0/g, ' ').trim();
  const hasRealNik = rawNip !== '' && rawNip !== '-';
  const cleanNip = hasRealNik
    ? rawNip
    : `- (${fallbackKey || cleanEmail.split('@')[0] || no})`;

  return {
    no,
    role: cleanRole,
    nip: cleanNip,
    nik: hasRealNik ? rawNip : null,
    username: null,
    name: String(name || '').replace(/\u00A0/g, ' ').trim(),
    email: cleanEmail,
    jurusan: 'Teknik Elektro',
    prodi: normalizeTeProdi(prodi),
    unit: cleanRole === 'Tata Usaha' ? 'Jurusan Teknik Elektro' : cleanJabatan,
    jabatan: cleanJabatan,
    status: 'Aktif',
    hasCompetencyRecord: 0,
  };
};

const TE_USERS = [
  // Sheet: Dosen (No 1 - 53)
  sdm(1, 'Dr. Ir. Indra Hardian Mulyadi, S.T., M.Eng., IPM', '117179', 'indra@polibatam.ac.id', 'Kajur', 'Ketua Jurusan Teknik Elektro', 'Teknologi Rekayasa Elektronika'),
  sdm(2, 'Ridwan, S.ST, M.Tr.', '113113', 'ridwan@polibatam.ac.id', 'Sekjur', 'Sekretaris I Jurusan Teknik Elektro', 'Teknologi Rekayasa Elektronika'),
  sdm(3, 'Dessy Oktani, S.T., M.T', '110075', 'dessy@polibatam.ac.id', 'Sekjur', 'Sekretaris II Jurusan Teknik Elektro', 'Teknik Instrumentasi'),
  sdm(4, 'Muhammad Arifin, S.Si., M.Si.', '116161', 'arifin@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknik Elektronika Manufaktur', 'Teknik Elektronika Manufaktur'),
  sdm(5, 'Ir. Irwanto Zarma Putra, S.Pd., M.Eng.', '118200', 'irwanto@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Pembangkit Energi', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(6, 'Nanta Fakih Prebianto, S.ST, M.Sc.', '117182', 'nanta@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Elektronika', 'Teknologi Rekayasa Elektronika'),
  sdm(7, 'Diono, S.Tr.T., M.Sc.', '120243', 'diono@polibatam.ac.id', 'KPS', 'Koordinator Program Studi Teknik Mekatronika', 'Teknik Mekatronika'),
  sdm(8, 'Anugerah Wibisana, S.Tr.T., M.Tr.T.', '122287', 'wibisana@gmail.com', 'KPS', 'Koordinator Program Studi Teknologi Rekayasa Robotika', 'Teknologi Rekayasa Robotika'),
  sdm(9, 'Abdullah Sani, S.ST., M.Sc.', '113119', 'sani@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(10, 'Aditya Gautama, S.T., M.T.', '117180', 'adityagautama@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Instrumentasi'),
  sdm(11, 'Adlian Jefiza, S.Pd., M.T.', '119220', 'adlianjefiza@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(12, 'Afif Nuril Musthofa, S.Tr.T., M.Tr.T.', '125340', 'afifnuril@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(13, "Ahmad Syafi'i, S.Pd., M.T.", '124311', "ahmadsyafi'i@polibatam.ac.id", 'Dosen', 'Dosen', 'Teknik Instrumentasi'),
  sdm(14, 'Budiana, S.Si., M.Si', '117194', 'budiana@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(15, 'Dr. Abdurahman Dwijotomo, S.ST., M.Sc', '122257', 'dwijotomo@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(16, 'Dr. Iman Fahruzi, S.T., M.T.', '100007', 'iman@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(17, 'Eka Mutia Lubis, S.Pd., M.Pd', '117186', 'mutia@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(18, 'Eko Rudiawan Jamzuri, M.Sc.', '113117', 'ekorudiawan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(19, 'Emelia Rosari Siregar, M.A.', '125363', 'emeliarosari@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(20, 'Fadli Firdaus, M.Pd.', '122271', 'Fadlifirdaus@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(21, 'Feralia Fitri, S.T., M.T', '125364', 'feralia@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(22, 'Hana Mutialif Maulidiah, S.T., M.Sc.', '120241', 'hana@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(23, 'Handri Toar, S.ST., M.Tr.T.', '113114', 'toar@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(24, 'Hasnira, S.ST., M.Tr.T', '113112', 'rhara@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(25, 'Hendawan Soebhakti, S.T., M.T.', '104031', 'hendawan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(26, 'Ika Karlina Laila Nur Suciningtyas, S.Si., M.Si', '119219', 'ikakarlina@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(27, 'Illa Aryeni, S.T., M.T.', '122255', 'illaaryeni@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(28, 'Ir. Daniel Sutopo Pamungkas, Ph.D., IPM', '100006', 'daniel@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(29, 'Ir. Fauzun Atabiq, S.T., M.Cs', '110073', 'atabiq@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(30, 'Ir. Fitriyanti Nakul, S.Pd, M.Si', '118197', 'fitriyantinakul@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(31, 'Ir. Jhon Hericson Purba, S.Pd., M.Pd', '119230', 'jhonhericson@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(32, 'Ir. Muhammad Syafei Gozali, ST. MT', '107050', 'syafei@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(33, 'Ir. Vivin Octowinandi, S.Tr.T., M.Sc.', '120242', 'vivin@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(34, 'Jihan Zeinyuta Rosafira, S.T., M.Eng.', '125349', 'jihan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(35, 'Lalu Kaisar Wisnu Kita, S.T., M.Sc.', '123290', 'wisnulalu@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(36, 'Maria Evita Sari, S.Pd., M.Hum.', '125365', 'mariaevita@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(37, 'Mishthafiyatillah, S.Si., M.Sc', '124328', 'mishthafiyatillah@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(38, "Mu'thiana Gusnam, S.Kom., M.T.", '123293', 'muthiana@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Instrumentasi'),
  sdm(39, 'Muhammad Naufal Airlangga Diputra, S.Pd., M.P.H', '122281', 'airlangga@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(40, 'Muhammad Veven, S.Kom., M.Eng.', '125336', 'veven@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(41, 'Nadhrah Wivanius, S.Si., M.Si', '115141', 'nadhrah@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur'),
  sdm(42, 'Naurah Nazhifah, S.Kom., M.C.S.(AI).', '125337', 'nauranazhifah@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(43, 'Nur Sakinah Asaad, S.T., M.T.', '', 'nina.asaad@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Elektronika Manufaktur', 'nina.asaad'),
  sdm(44, 'Rifky Afriza, S.Tr.T., M.Sc', '125339', 'Rifky.afriza@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(45, 'Rifqi Amalya Fatekha, S.ST., M.Tr.T.', '113107', 'rifqi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(46, 'Ririn Humaera, M.Pd', '124322', 'ririn@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Elektronika'),
  sdm(47, 'Riska Analia, S.ST, M.Sc', '', 'riskaanalia@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika', 'riskaanalia'),
  sdm(48, 'Robi Kurniawan, S.T., M.T.', '125356', 'robi@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),
  sdm(49, 'Ryan Satria Wijaya, S.Tr.T., M.Tr.T.', '121249', 'ryan@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(50, 'Senanjung Prayoga, S.Pd., M.T.', '115149', 'senanjung@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika'),
  sdm(51, 'Sulistiono, S.T., M.T.', '125367', 'sulistiono@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknik Mekatronika'),
  sdm(52, 'Susanto, S.ST, M.Sc', '', 'susanto@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Robotika', 'susanto'),
  sdm(53, 'Yusiran, S.Si, M.T', '123294', 'yusiran@polibatam.ac.id', 'Dosen', 'Dosen', 'Teknologi Rekayasa Pembangkit Energi'),

  // Sheet: Laboran dan TU (No 1 - 22)
  sdm(54, 'Shelly Sri Pitriani, A.Md.', '222329', 'shellysripitriani@polibatam.ac.id', 'Koordinator Lab', 'Koordinator Laboratorium', 'Teknologi Rekayasa Elektronika'),
  sdm(55, 'Arif Wahyu Budiarto, S.Tr.', '214192', 'arifwahyu@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(56, 'Bayu Prayogo Setiawan, S.Tr.T.', '217270', 'bayu@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(57, 'Dodi Radot Lumbantoruan, S.Tr.T.', '218283', 'dodi@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(58, 'Dwi Imam Mulyono, A.Md.', '220314', 'Dwiimam@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Instrumentasi'),
  sdm(59, "Hidayatussa'adah, S.Si", '221319', "hidayatussa'adah@polibatam.ac.id", 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(60, 'Ilham Kurnia, S.Tr.T.', '218290', 'Ilham@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mekatronika'),
  sdm(61, 'Indra Daulay, S.Pd.', '218276', 'indradaulay@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(62, 'Ir. Ari Setiawan, S.Tr.T., M.Tr.T', '', 'setiawan@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika', 'setiawan'),
  sdm(63, 'Ira Zamzami, S.Tr.T', '218293', 'irazamzami@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(64, 'Juliansyah Yangu, S.Tr.T', '217260', 'juliansyah@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknik Mekatronika'),
  sdm(65, 'Nashrullah Abdurrahman Hanif, S.Tr.T', '224349', 'Nashrullah@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(66, 'Novi Andri Yani, A.Md', '222330', 'novi@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(67, 'Nurhayati Fitri, A.Md', '222328', 'nurhayatifitri@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(68, 'Oloan Gana Putra Siregar, S.Tr.T', '224350', 'Oloan@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(69, 'Rabiah Al Adawiyah Anwar, S.Pd.', '217268', 'rabiah@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(70, 'Riki Ria, S.Tr.T', '217269', 'rikiria@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(71, 'Syukur Dwi Febri Pangestu, S.Tr.T.', '221322', 'Syukur@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(72, 'Yulfiana Harini, S.Tr.T.', '220312', 'yulfiana@polibatam.ac.id', 'Laboran', 'Laboran', 'Teknologi Rekayasa Elektronika'),
  sdm(73, 'Dede Nurdiansyah, S.Sos.', '218292', 'dedenurdiansyah@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknologi Rekayasa Robotika'),
  sdm(74, 'Nurkholifah, S.E.I', '212137', 'Kholifahnur@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknologi Rekayasa Elektronika'),
  sdm(75, 'Tira Juliana, A.Md.', '212132', 'tira@polibatam.ac.id', 'Tata Usaha', 'Tata Usaha', 'Teknologi Rekayasa Pembangkit Energi'),
];

module.exports = { TE_USERS, normalizeTeProdi };
