require('dotenv').config();
const pool = require('../config/db');
const {
  makeEquivalenceMemberKey,
  detectEquivalenceConflicts,
} = require('../utils/competencyHelpers');

const EXCLUDED_NAMES = new Set([
  'Magang Industri',
  'Pelaporan Kerja',
  'Tugas Akhir',
  'Asistensi Mengajar (pilihan)',
  'Proposal Tugas Akhir',
  'Studi Independen (pilihan)',
  'Pertukaran Pelajar (pilihan)',
  'Proposal Proyek Akhir',
  'Proyek Akhir',
  'Proyek Kemanusiaan (pilihan)',
]);

const STRIP_S2_NAMES = new Set([
  'Penulisan Karya Ilmiah',
  'Kecerdasan Buatan',
  'Metodologi Penelitian',
]);

const MERGE_TARGETS = new Map([
  ['Kesehatan dan Keselamatan Kerja', 'Keselamatan dan Kesehatan Kerja'],
  ['Keselamatan dan Kesehatan Kerja', 'Keselamatan dan Kesehatan Kerja'],
  ['Pendidikan Bahasa Indonesia', 'Pendidikan Bahasa Indonesia'],
  ['Bahasa Indonesia', 'Pendidikan Bahasa Indonesia'],
]);

async function seedEquivalenceApproved() {
  const conn = await pool.getConnection();
  try {
    const jurusan = 'Teknik Informatika';

    const [dupNames] = await conn.query(
      `SELECT name, COUNT(DISTINCT prodi) AS prodi_count
       FROM mata_kuliah
       WHERE jurusan = ?
       GROUP BY name
       HAVING prodi_count > 1
       ORDER BY prodi_count DESC, name ASC`,
      [jurusan]
    );

    const groupsMap = new Map();

    for (const g of dupNames) {
      if (EXCLUDED_NAMES.has(g.name)) continue;

      const [members] = await conn.query(
        `SELECT id, jurusan, prodi, code, name, semester, sks
         FROM mata_kuliah
         WHERE jurusan = ? AND name = ?
         ORDER BY prodi ASC, semester ASC, id ASC`,
        [jurusan, g.name]
      );

      const filteredMembers = STRIP_S2_NAMES.has(g.name)
        ? members.filter((m) => m.prodi !== 'S2 Teknik Komputer')
        : members;

      const targetGroupName = MERGE_TARGETS.get(g.name) || g.name;
      if (!groupsMap.has(targetGroupName)) {
        groupsMap.set(targetGroupName, []);
      }
      groupsMap.get(targetGroupName).push(...filteredMembers);
    }

    const savedGroups = [];
    const skippedExistingGroups = [];
    const conflictedGroups = [];

    for (const [groupName, rawMembers] of groupsMap.entries()) {
      const uniqueMap = new Map();
      for (const m of rawMembers) {
        const key = makeEquivalenceMemberKey(m.prodi, m.code, m.name);
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, m);
        }
      }
      const members = Array.from(uniqueMap.values());
      if (members.length < 2) continue;

      // Cek apakah seluruh anggota sudah ada di kelompok yang tersimpan
      const memberKeys = members.map((m) =>
        makeEquivalenceMemberKey(m.prodi, m.code, m.name)
      );
      const [existingMembers] = await conn.query(
        `SELECT group_id, prodi, course_code, course_name
         FROM anggota_mata_kuliah_setara
         WHERE jurusan = ?`,
        [jurusan]
      );
      const existingByKey = new Map(
        existingMembers.map((em) => [
          makeEquivalenceMemberKey(em.prodi, em.course_code, em.course_name),
          em.group_id,
        ])
      );
      const existingGroupIds = new Set(
        memberKeys.map((k) => existingByKey.get(k)).filter(Boolean)
      );
      if (
        existingGroupIds.size === 1 &&
        memberKeys.every((k) => existingByKey.has(k))
      ) {
        skippedExistingGroups.push(groupName);
        continue;
      }

      // Cek bentrok nilai sebelum menyimpan!
      const conflicts = await detectEquivalenceConflicts(conn, jurusan, members);
      if (conflicts.length > 0) {
        conflictedGroups.push({
          groupName,
          members: members.map((m) => `${m.prodi} (${m.code} - ${m.name})`),
          conflicts,
        });
        continue;
      }

      await conn.beginTransaction();
      try {
        const [ins] = await conn.query(
          'INSERT INTO kelompok_mata_kuliah_setara (jurusan, nama_kelompok) VALUES (?, ?)',
          [jurusan, groupName]
        );
        const groupId = ins.insertId;

        for (const m of members) {
          await conn.query(
            `INSERT INTO anggota_mata_kuliah_setara
              (group_id, mata_kuliah_id, jurusan, prodi, course_code, course_name)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [groupId, m.id, jurusan, m.prodi, m.code, m.name]
          );
        }

        await conn.commit();
        savedGroups.push({
          groupId,
          groupName,
          memberCount: members.length,
        });
      } catch (err) {
        await conn.rollback();
        throw err;
      }
    }

    console.log('Saved groups count:', savedGroups.length);
    console.log('Skipped already existing groups:', skippedExistingGroups.length);
    console.log('Conflicted groups count (NOT saved):', conflictedGroups.length);
    if (conflictedGroups.length > 0) {
      console.log('CONFLICT DETAILS:', JSON.stringify(conflictedGroups, null, 2));
    }
  } finally {
    conn.release();
    await pool.end();
  }
}

seedEquivalenceApproved().catch((err) => {
  console.error('seedEquivalenceApproved failed:', err);
  process.exit(1);
});
