// Dataset mata kuliah Dosen Pengajar per program studi (Semester Ganjil)
export const COURSES_BY_PRODI = {
  'Teknik Informatika': [
    {
      id: 1,
      no: 1,
      code: 'IF318',
      name: 'Statistika',
      semester: 3,
      sks: 3,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 3, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 2,
      no: 2,
      code: 'PK31F',
      name: 'Pendidikan Kewarganegaraan',
      semester: 3,
      sks: 4,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 6, swono: 4, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 3,
      no: 3,
      code: 'IF314',
      name: 'Proyek Inovasi Agile',
      semester: 1,
      sks: 2,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 6, swono: 2, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: '-',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 4,
      no: 4,
      code: 'IF317',
      name: 'Interaksi Manusia Komputer',
      semester: 1,
      sks: 2,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 7, swono: 5, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 5,
      no: 5,
      code: 'IF315',
      name: 'Rekayasa Perangkat Lunak Lanjut',
      semester: 3,
      sks: 4,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 5, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 6,
      no: 6,
      code: 'IF316',
      name: 'Mata Kuliah Pilihan Web',
      semester: 3,
      sks: 2,
      prodi: 'Teknik Informatika',
      rekap: { dwi: 6, swono: 8, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    }
  ],

  'Teknik Rekayasa Perangkat Lunak': [
    {
      id: 201,
      no: 1,
      code: 'TR101',
      name: 'Algoritma dan Struktur Data Terapan',
      semester: 1,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 7, swono: 5, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 202,
      no: 2,
      code: 'TR102',
      name: 'Basis Data Terapan',
      semester: 1,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 6, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 203,
      no: 3,
      code: 'TR201',
      name: 'Pemrograman Berorientasi Objek Terapan',
      semester: 3,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 6, swono: 8, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 204,
      no: 4,
      code: 'TR202',
      name: 'Rekayasa Kebutuhan Perangkat Lunak',
      semester: 3,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 7, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 205,
      no: 5,
      code: 'TR301',
      name: 'Arsitektur Perangkat Lunak',
      semester: 3,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 5, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 206,
      no: 6,
      code: 'TR302',
      name: 'Manajemen Proyek TI Terapan',
      semester: 3,
      prodi: 'Teknik Rekayasa Perangkat Lunak',
      rekap: { dwi: 6, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    }
  ],

  'Animasi': [
    {
      id: 301,
      no: 1,
      code: 'AN101',
      name: 'Prinsip Dasar Animasi 2D',
      semester: 1,
      prodi: 'Animasi',
      rekap: { dwi: 7, swono: 4, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 302,
      no: 2,
      code: 'AN102',
      name: 'Desain Karakter dan Konsep Seni',
      semester: 1,
      prodi: 'Animasi',
      rekap: { dwi: 8, swono: 5, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 303,
      no: 3,
      code: 'AN201',
      name: 'Pemodelan Karakter 3D',
      semester: 3,
      prodi: 'Animasi',
      rekap: { dwi: 6, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 304,
      no: 4,
      code: 'AN202',
      name: 'Rigging dan Animasi 3D',
      semester: 3,
      prodi: 'Animasi',
      rekap: { dwi: 5, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 305,
      no: 5,
      code: 'AN301',
      name: 'Tata Cahaya dan Rendering',
      semester: 3,
      prodi: 'Animasi',
      rekap: { dwi: 7, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 306,
      no: 6,
      code: 'AN302',
      name: 'Papan Cerita dan Tata Sinema Digital',
      semester: 3,
      prodi: 'Animasi',
      rekap: { dwi: 6, swono: 5, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    }
  ],

  'Rekayasa Keamanan Siber': [
    {
      id: 401,
      no: 1,
      code: 'KS101',
      name: 'Keamanan Jaringan Komputer',
      semester: 1,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 6, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 402,
      no: 2,
      code: 'KS102',
      name: 'Kriptografi Terapan',
      semester: 1,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 7, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 403,
      no: 3,
      code: 'KS201',
      name: 'Analisis Forensik Digital',
      semester: 3,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 6, swono: 8, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 404,
      no: 4,
      code: 'KS202',
      name: 'Keamanan Sistem Operasi',
      semester: 3,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 5, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 405,
      no: 5,
      code: 'KS301',
      name: 'Ethical Hacking & Penetration Testing',
      semester: 3,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 7, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 406,
      no: 6,
      code: 'KS302',
      name: 'Manajemen Risiko Keamanan Siber',
      semester: 3,
      prodi: 'Rekayasa Keamanan Siber',
      rekap: { dwi: 6, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    }
  ],

  'Teknologi Rekayasa Multimedia': [
    {
      id: 501,
      no: 1,
      code: 'TR301',
      name: 'Pemodelan 3D dan Animasi',
      semester: 3,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 8, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 502,
      no: 2,
      code: 'TR302',
      name: 'Desain Audio Visual',
      semester: 3,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 6, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 503,
      no: 3,
      code: 'TR303',
      name: 'Pemrograman Game',
      semester: 3,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 7, swono: 5, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 504,
      no: 4,
      code: 'TR101',
      name: 'Fotografi dan Videografi Digital',
      semester: 1,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 7, swono: 6, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Dwi A.',
        pengajar1: 'Swono S.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 505,
      no: 5,
      code: 'TR102',
      name: 'Desain Grafis dan Tipografi',
      semester: 1,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 6, swono: 7, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    },
    {
      id: 506,
      no: 6,
      code: 'TR201',
      name: 'Interaktivitas Multimedia',
      semester: 3,
      prodi: 'Teknologi Rekayasa Multimedia',
      rekap: { dwi: 6, swono: 8, nadya: '-', sri: '-' },
      nilaiMinimal: { koordinator: 6, pengajar: 4 },
      penugasan: {
        koordinator: 'Swono S.',
        pengajar1: 'Dwi A.',
        pengajar2: '-',
        pengajar3: '-',
        pengajar4: '-'
      }
    }
  ],

  'Teknik Geomatika': []
};

// Dataset Dosen Wali sesuai screenshot Figma
export const DOSEN_WALI_DATA = {
  'Teknik Informatika': [
    {
      id: 'w-1',
      no: 1,
      name: 'Dwi Amalia Purnamasari',
      nip: '121248',
      scores: {
        perwalian: 3,
        biayaKuliah: 5,
        kurikulum: 5,
        peraturan: 1,
        komunikasi: 2,
        motivasi: 2
      },
      average: 3.0,
      evaluasi: 'Cukup',
      tindakLanjut: 'Pendampingan peraturan akademik'
    },
    {
      id: 'w-2',
      no: 2,
      name: 'Swono Sibagariang',
      nip: '119224',
      scores: {
        perwalian: 5,
        biayaKuliah: 3,
        kurikulum: 3,
        peraturan: 3,
        komunikasi: 5,
        motivasi: 5
      },
      average: 4.0,
      evaluasi: 'Kompetensi Kuat',
      tindakLanjut: 'Pendampingan peraturan akademik'
    },
    {
      id: 'w-3',
      no: 3,
      name: 'Nadya Setya Handayani',
      nip: '125351',
      scores: {
        perwalian: 5,
        biayaKuliah: 3,
        kurikulum: 3,
        peraturan: 3,
        komunikasi: 5,
        motivasi: 5
      },
      average: 4.0,
      evaluasi: 'Kompetensi Kuat',
      tindakLanjut: 'Belum Diisi'
    },
    {
      id: 'w-4',
      no: 5,
      name: 'Rusyda Yunus',
      nip: '102030',
      scores: {
        perwalian: 1,
        biayaKuliah: 2,
        kurikulum: 1,
        peraturan: 3,
        komunikasi: 4,
        motivasi: 5
      },
      average: 2.7,
      evaluasi: 'Perlu Pembinaan',
      tindakLanjut: 'Pelatihan perwalian'
    }
  ],
  'Teknik Rekayasa Perangkat Lunak': [
    {
      id: 'w-tr-1',
      no: 1,
      name: 'Andri Albertha Pratama',
      nip: '118021',
      scores: {
        perwalian: 4,
        biayaKuliah: 4,
        kurikulum: 5,
        peraturan: 4,
        komunikasi: 5,
        motivasi: 4
      },
      average: 4.3,
      evaluasi: 'Kompetensi Kuat',
      tindakLanjut: 'Belum Diisi'
    },
    {
      id: 'w-tr-2',
      no: 2,
      name: 'Festy Winda Sari',
      nip: '115042',
      scores: {
        perwalian: 3,
        biayaKuliah: 4,
        kurikulum: 3,
        peraturan: 4,
        komunikasi: 3,
        motivasi: 4
      },
      average: 3.5,
      evaluasi: 'Cukup',
      tindakLanjut: 'Pendampingan peraturan akademik'
    }
  ],
  'Animasi': [
    {
      id: 'w-an-1',
      no: 1,
      name: 'Budi Raharjo',
      nip: '120015',
      scores: {
        perwalian: 4,
        biayaKuliah: 3,
        kurikulum: 4,
        peraturan: 3,
        komunikasi: 4,
        motivasi: 4
      },
      average: 3.7,
      evaluasi: 'Cukup',
      tindakLanjut: 'Pelatihan perwalian'
    }
  ],
  'Rekayasa Keamanan Siber': [
    {
      id: 'w-ks-1',
      no: 1,
      name: 'Hafiz Prasetyo',
      nip: '122044',
      scores: {
        perwalian: 5,
        biayaKuliah: 4,
        kurikulum: 5,
        peraturan: 4,
        komunikasi: 5,
        motivasi: 5
      },
      average: 4.7,
      evaluasi: 'Kompetensi Kuat',
      tindakLanjut: 'Belum Diisi'
    }
  ],
  'Teknologi Rekayasa Multimedia': [
    {
      id: 'w-trm-1',
      no: 1,
      name: 'Siti Rahmawati',
      nip: '123019',
      scores: {
        perwalian: 3,
        biayaKuliah: 3,
        kurikulum: 4,
        peraturan: 2,
        komunikasi: 4,
        motivasi: 3
      },
      average: 3.2,
      evaluasi: 'Cukup',
      tindakLanjut: 'Pendampingan peraturan akademik'
    }
  ],
  'Teknik Geomatika': []
};
