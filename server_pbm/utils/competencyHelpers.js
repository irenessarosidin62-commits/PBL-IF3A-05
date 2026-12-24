const pool = require('../config/db');

const ACTIVE_PERIOD = {
  academicYear: process.env.ACTIVE_ACADEMIC_YEAR || '2026/2027',
  semester: process.env.ACTIVE_SEMESTER === 'Genap' ? 'Genap' : 'Ganjil',
};

/**
 * Mengembalikan daftar angka semester yang valid berdasarkan jenjang prodi dan semester aktif.
 * D3 ganjil = [1, 3, 5], D3 genap = [2, 4, 6]
 * D4 ganjil = [1, 3, 5, 7], D4 genap = [2, 4, 6, 8]
 */
const getAllowedSemestersForProdi = (prodiName = '', activeSemester = 'Ganjil') => {
  const isOdd = activeSemester !== 'Genap';
  const trimmed = String(prodiName || '').trim().toUpperCase();

  if (trimmed.startsWith('D2')) {
    return isOdd ? [1] : [2];
  }
  if (trimmed.startsWith('D3')) {
    return isOdd ? [1, 3, 5] : [2, 4, 6];
  }
  if (trimmed.startsWith('S2')) {
    return isOdd ? [1, 3] : [2, 4];
  }
  // D4 dan default
  return isOdd ? [1, 3, 5, 7] : [2, 4, 6, 8];
};

const isCourseAllowedForProdiAndSemester = (prodiName, courseSemester, activeSemester) => {
  const semNum = Number(courseSemester);
  if (!Number.isInteger(semNum) || semNum < 1) return false;
  const allowed = getAllowedSemestersForProdi(prodiName, activeSemester);
  return allowed.includes(semNum);
};

const makeEquivalenceMemberKey = (prodi, courseCode, courseName) =>
  `${String(prodi || '').trim().toLowerCase()}::${String(courseCode || '').trim().toUpperCase()}::${String(courseName || '').trim().toLowerCase()}`;

const makeNameOnlyEquivalenceKey = (prodi, courseName) =>
  `${String(prodi || '').trim().toLowerCase()}::${String(courseName || '').trim().toLowerCase()}`;

/**
 * Memuat peta kelompok mata kuliah setara untuk satu jurusan dari tabel kelompok_mata_kuliah_setara & anggota_mata_kuliah_setara.
 */
const loadEquivalenceMaps = async (connOrPool, jurusan) => {
  const db = connOrPool || pool;
  const [rows] = await db.query(
    `SELECT a.id, a.group_id, a.mata_kuliah_id, a.prodi, a.course_code, a.course_name, k.nama_kelompok
     FROM anggota_mata_kuliah_setara a
     INNER JOIN kelompok_mata_kuliah_setara k ON k.id = a.group_id
     WHERE k.jurusan = ?
     ORDER BY a.group_id ASC, a.prodi ASC, a.course_code ASC`,
    [jurusan]
  );

  const membersByGroupId = new Map();
  const groupIdByMemberKey = new Map();
  const groupIdByMkId = new Map();
  const groupIdByProdiName = new Map();

  for (const r of rows) {
    const member = {
      id: r.id,
      groupId: r.group_id,
      mataKuliahId: r.mata_kuliah_id,
      prodi: r.prodi,
      code: r.course_code,
      name: r.course_name,
      groupName: r.nama_kelompok || null,
    };

    if (!membersByGroupId.has(r.group_id)) {
      membersByGroupId.set(r.group_id, []);
    }
    membersByGroupId.get(r.group_id).push(member);

    groupIdByMemberKey.set(
      makeEquivalenceMemberKey(r.prodi, r.course_code, r.course_name),
      r.group_id
    );
    groupIdByProdiName.set(
      makeNameOnlyEquivalenceKey(r.prodi, r.course_name),
      r.group_id
    );
    if (r.mata_kuliah_id) {
      groupIdByMkId.set(Number(r.mata_kuliah_id), r.group_id);
    }
  }

  const resolveForCourse = ({ id, prodi, code, name }) => {
    let groupId = null;
    if (id && Number.isInteger(Number(id)) && groupIdByMkId.has(Number(id))) {
      groupId = groupIdByMkId.get(Number(id));
    } else if (code && name) {
      groupId =
        groupIdByMemberKey.get(makeEquivalenceMemberKey(prodi, code, name)) ||
        null;
    }
    if (!groupId && name) {
      groupId = groupIdByProdiName.get(makeNameOnlyEquivalenceKey(prodi, name)) || null;
    }

    if (!groupId) {
      return {
        equivalenceGroupId: null,
        equivalentProdis: [],
        equivalentCourses: [],
      };
    }

    const members = membersByGroupId.get(groupId) || [];
    const currentKey = makeEquivalenceMemberKey(prodi, code, name);
    const others = members.filter(
      (m) => makeEquivalenceMemberKey(m.prodi, m.code, m.name) !== currentKey
    );
    const equivalentProdis = [...new Set(others.map((m) => m.prodi))];

    return {
      equivalenceGroupId: groupId,
      equivalentProdis,
      equivalentCourses: others,
    };
  };

  return {
    membersByGroupId,
    groupIdByMemberKey,
    groupIdByMkId,
    resolveForCourse,
  };
};

/**
 * Memeriksa bentrok nilai pada anggota kelompok mata kuliah setara antar prodi
 * untuk (user, academic_year, semester) yang sama di Laboran dan Dosen.
 * Tidak mengubah atau menimpa nilai apa pun.
 */
const detectEquivalenceConflicts = async (connOrPool, jurusan, members = []) => {
  if (!Array.isArray(members) || members.length < 2) return [];

  const db = connOrPool || pool;
  const conflicts = [];

  const byProdiName = new Map();
  for (const m of members) {
    byProdiName.set(
      makeNameOnlyEquivalenceKey(m.prodi, m.name || m.course_name),
      m
    );
  }

  // 1. Cek Laboran (kompetensi_laboran)
  const [labRows] = await db.query(
    `SELECT kl.user_id, COALESCE(u.name, 'Laboran') AS user_name, kl.academic_year, kl.semester,
            kl.prodi, kl.course_code, kl.course_name, kl.score
     FROM kompetensi_laboran kl
     LEFT JOIN pengguna u ON u.id = kl.user_id
     WHERE kl.jurusan = ? AND kl.is_skipped = 0 AND kl.score IS NOT NULL`,
    [jurusan]
  );

  const labBuckets = new Map();
  for (const r of labRows) {
    const key = makeEquivalenceMemberKey(r.prodi, r.course_code, r.course_name);
    const match = members.find(
      (m) => makeEquivalenceMemberKey(m.prodi, m.code || m.course_code, m.name || m.course_name) === key
    );
    if (!match) continue;

    const bucketKey = `${r.user_id}::${r.academic_year}::${r.semester}`;
    if (!labBuckets.has(bucketKey)) {
      labBuckets.set(bucketKey, {
        role: 'Laboran',
        userId: r.user_id,
        userName: r.user_name,
        academicYear: r.academic_year,
        semester: r.semester,
        items: [],
      });
    }
    labBuckets.get(bucketKey).items.push({
      prodi: r.prodi,
      code: r.course_code,
      name: r.course_name,
      score: Number(r.score),
    });
  }

  for (const bucket of labBuckets.values()) {
    const distinctScores = new Set(bucket.items.map((i) => i.score));
    if (distinctScores.size > 1) {
      conflicts.push(bucket);
    }
  }

  // 2. Cek Dosen (nilai_kompetensi_pengajar)
  const [dosenRows] = await db.query(
    `SELECT nkp.user_id, COALESCE(u.name, nkp.lecturer_name, 'Dosen') AS user_name,
            nkp.academic_year, nkp.semester, nkp.prodi, nkp.course_name, nkp.score
     FROM nilai_kompetensi_pengajar nkp
     LEFT JOIN pengguna u ON u.id = nkp.user_id
     WHERE nkp.jurusan = ? AND nkp.is_skipped = 0 AND nkp.status = 'Terisi' AND nkp.score IS NOT NULL`,
    [jurusan]
  );

  const dosenBuckets = new Map();
  for (const r of dosenRows) {
    const match = byProdiName.get(makeNameOnlyEquivalenceKey(r.prodi, r.course_name));
    if (!match) continue;

    const bucketKey = `${r.user_id || r.user_name}::${r.academic_year}::${r.semester}`;
    if (!dosenBuckets.has(bucketKey)) {
      dosenBuckets.set(bucketKey, {
        role: 'Dosen',
        userId: r.user_id,
        userName: r.user_name,
        academicYear: r.academic_year,
        semester: r.semester,
        items: [],
      });
    }
    dosenBuckets.get(bucketKey).items.push({
      prodi: r.prodi,
      code: match.code || match.course_code || '-',
      name: r.course_name,
      score: Number(r.score),
    });
  }

  for (const bucket of dosenBuckets.values()) {
    const distinctScores = new Set(bucket.items.map((i) => i.score));
    if (distinctScores.size > 1) {
      conflicts.push(bucket);
    }
  }

  return conflicts;
};

module.exports = {
  ACTIVE_PERIOD,
  getAllowedSemestersForProdi,
  isCourseAllowedForProdiAndSemester,
  makeEquivalenceMemberKey,
  makeNameOnlyEquivalenceKey,
  loadEquivalenceMaps,
  detectEquivalenceConflicts,
};
