export const ACADEMIC_YEARS = ['2025/2026', '2026/2027'];

export const SEMESTERS = ['Ganjil', 'Genap'];

export const CURRICULUMS = ['Kurikulum 2025', 'Kurikulum 2026'];

export const JURUSAN_LIST = [
  'Manajemen Bisnis',
  'Teknik Elektro',
  'Teknik Informatika',
  'Teknik Mesin'
];

export const PRODI_BY_JURUSAN = {
  'Teknik Informatika': [
    'D3 Teknik Informatika',
    'D4 Teknologi Rekayasa Multimedia',
    'D3 Teknologi Geomatika',
    'D4 Animasi',
    'D4 Rekayasa Keamanan Siber',
    'D4 Teknologi Rekayasa Perangkat Lunak',
    'D4 Teknologi Permainan',
    'S2 Teknik Komputer'
  ],
  'Manajemen Bisnis': [
    'D3 Akuntansi',
    'D4 Akuntansi Manajerial',
    'D4 Administrasi Bisnis Terapan',
    'D4 Logistik Perdagangan Internasional',
    'D2 Jalur Cepat Distribusi Barang',
    'S2 Terapan Pemasaran, Inovasi dan Teknologi'
  ],
  'Teknik Mesin': [
    'D3 Teknik Mesin',
    'D3 Teknik Perawatan Pesawat Udara',
    'D4 Teknologi Rekayasa Konstruksi Perkapalan',
    'D4 Teknologi Rekayasa Pengelasan dan Fabrikasi',
    'D4 Teknologi Rekayasa Metalurgi',
    'Program Profesi Insinyur (PSPPI)'
  ],
  'Teknik Elektro': [
    'D3 Teknik Elektronika Manufaktur',
    'D4 Teknologi Rekayasa Elektronika',
    'D3 Teknik Instrumentasi',
    'D4 Teknik Mekatronika',
    'D4 Teknologi Rekayasa Pembangkit Energi',
    'D4 Teknologi Rekayasa Robotika'
  ]
};

export const getProdiByJurusan = (jurusan) =>
  PRODI_BY_JURUSAN[jurusan] || PRODI_BY_JURUSAN['Teknik Informatika'];

export const extractJurusanFromUnit = (unit) => {
  if (!unit) return 'Teknik Informatika';
  const matched = JURUSAN_LIST.find((j) =>
    unit.toLowerCase().includes(j.toLowerCase())
  );
  return matched || 'Teknik Informatika';
};

export const FORM_STATUS = {
  DRAFT: 'Draf',
  PUBLISHED: 'Dipublikasikan'
};

export const RECAP_STATUS = {
  FILLED: 'Terisi',
  NOT_FILLED: 'Belum menginput'
};

export const ADVISOR_ASPECTS = [
  {
    code: 'A',
    title: 'Pengetahuan terhadap proses perwalian',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  },
  {
    code: 'B',
    title: 'Pengetahuan terhadap proses penanganan biaya kuliah',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  },
  {
    code: 'C',
    title: 'Pengetahuan terhadap kurikulum dan silabus',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  },
  {
    code: 'D',
    title: 'Pengetahuan terhadap peraturan akademik',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  },
  {
    code: 'E',
    title: 'Kemampuan berkomunikasi',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  },
  {
    code: 'F',
    title: 'Kemampuan memberikan motivasi',
    levels: [
      'Tidak tahu terhadap proses bisnisnya.',
      'Pernah membaca proses bisnisnya.',
      'Pernah membaca proses bisnis, prosedur dan seluruh dokumen terkait.',
      'Pernah melaksanakan seluruh proses bisnis, prosedur dan dokumen terkait.',
      'Pernah melaksanakan dan saya mempunyai usulan perbaikan.'
    ]
  }
];
