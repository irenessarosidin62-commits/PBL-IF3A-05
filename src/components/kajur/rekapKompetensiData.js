import { TI_COURSES_BY_PRODI, TI_PRODIS } from '../../constants/tiCoursesCatalog';

const SAMPLE_REKAP_PROFILES = [
  {
    rekap: { dwi: 6, swono: 7, nadya: '-', sri: 6 },
    penugasan: { koordinator: 'Swono S.', pengajar1: 'Dwi A.', pengajar2: '-', pengajar3: '-', pengajar4: '-' }
  },
  {
    rekap: { dwi: 7, swono: 5, nadya: '-', sri: 6 },
    penugasan: { koordinator: 'Dwi A.', pengajar1: 'Swono S.', pengajar2: '-', pengajar3: '-', pengajar4: '-' }
  },
  {
    rekap: { dwi: 6, swono: 4, nadya: '-', sri: '-' },
    penugasan: { koordinator: 'Dwi A.', pengajar1: '-', pengajar2: '-', pengajar3: '-', pengajar4: '-' }
  },
  {
    rekap: { dwi: 4, swono: 6, nadya: '-', sri: 5 },
    penugasan: { koordinator: 'Swono S.', pengajar1: 'Sri R.', pengajar2: '-', pengajar3: '-', pengajar4: '-' }
  }
];

// Dataset mata kuliah Dosen Pengajar resmi Jurusan Teknik Informatika sesuai urutan PDF
export const COURSES_BY_PRODI = Object.fromEntries(
  TI_PRODIS.map((prodi, pIdx) => {
    const list = TI_COURSES_BY_PRODI[prodi] || [];
    return [
      prodi,
      list.map((c, idx) => {
        const sample = SAMPLE_REKAP_PROFILES[idx % SAMPLE_REKAP_PROFILES.length];
        return {
          id: pIdx * 100 + idx + 1,
          no: idx + 1,
          code: c.code,
          name: c.name,
          semester: c.semester,
          sks: c.sks,
          prodi,
          rekap: { ...sample.rekap },
          nilaiMinimal: { koordinator: 6, pengajar: 4 },
          penugasan: { ...sample.penugasan }
        };
      })
    ];
  })
);

// Dataset Dosen Wali per program studi Jurusan Teknik Informatika
export const DOSEN_WALI_DATA = {
  'D3 Teknik Informatika': [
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
      no: 4,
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
  'D4 Teknologi Rekayasa Multimedia': [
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
  'D3 Teknologi Geomatika': [],
  'D4 Animasi': [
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
  'D4 Rekayasa Keamanan Siber': [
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
  'D4 Teknologi Rekayasa Perangkat Lunak': [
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
  'D4 Teknologi Permainan': [],
  'S2 Teknik Komputer': []
};
