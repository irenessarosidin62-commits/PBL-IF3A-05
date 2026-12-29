const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { getProdisByJurusan } = require('../constants/laboranDefaults');

const VALID_STATUSES = ['Aktif', 'Nonaktif'];
const VALID_SEMESTERS = ['Ganjil', 'Genap'];
const VALID_CLASS_KEYS = ['A', 'B', 'C', 'D', 'E', 'Batamindo'];
const JURUSAN_LIST = [
  'Manajemen Bisnis',
  'Teknik Elektro',
  'Teknik Informatika',
  'Teknik Mesin',
];

const PRODI_CODE_BY_NAME = {
  'D3 Teknik Informatika': 'IF',
  'Teknik Informatika': 'IF',
  'D4 Teknologi Rekayasa Perangkat Lunak': 'TRPL',
  'Teknik Rekayasa Perangkat Lunak': 'TRPL',
  'D4 Animasi': 'AN',
  Animasi: 'AN',
  'D4 Rekayasa Keamanan Siber': 'RKS',
  'Rekayasa Keamanan Siber': 'RKS',
  'D4 Teknologi Rekayasa Multimedia': 'TRM',
  'Teknologi Rekayasa Multimedia': 'TRM',
  'D3 Teknologi Geomatika': 'GM',
  'D4 Teknik Geomatika': 'GM',
  'Teknik Geomatika': 'GM',
  'D4 Teknologi Permainan': 'TP',
  'S2 Teknik Komputer': 'TK',
};

const KNOWN_LECTURER_CODES = {
  'dwi amalia purnamasari': 'DW',
  'yeni rokhayati': 'YR',
  'nadya satya': 'NS',
  'nadya satya handayani': 'ND',
  'ahmad hamim thohari': 'HT',
  'swono sibagariang': 'SS',
  'sri rahayu': 'SR',
  'festy winda sari': 'FW',
  'happy yugo prasetiya': 'HY',
  'qeysha nadine': 'QN',
  'bambang sudarsono': 'BS',
  'nurul hidayati': 'NH',
  'fitri handayani': 'FH',
  'gede arya wijaya': 'GA',
  'kartika sari': 'KS',
  'lukman hakim': 'LH',
  'nugroho adi': 'NA',
};

let ensureSchemaPromise = null;
const ensureSekjurSchema = async () => {
  if (!ensureSchemaPromise) {
    ensureSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS program_studi_jurusan (
          id INT AUTO_INCREMENT PRIMARY KEY,
          jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
          kode VARCHAR(20) NOT NULL,
          nama VARCHAR(150) NOT NULL,
          kps VARCHAR(150) NOT NULL DEFAULT 'Belum ditetapkan',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_jurusan_prodi_kode (jurusan, kode)
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pemetaan_dosen_wali (
          id INT AUTO_INCREMENT PRIMARY KEY,
          jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
          academic_year VARCHAR(20) NOT NULL DEFAULT '2026/2027',
          prodi VARCHAR(150) NOT NULL,
          prodi_code VARCHAR(20) NOT NULL,
          angkatan VARCHAR(10) NOT NULL,
          kelas VARCHAR(30) NOT NULL,
          lecturer_user_id INT NOT NULL,
          finished_2026 TINYINT(1) NOT NULL DEFAULT 0,
          updated_by INT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_wali_class (jurusan, academic_year, prodi_code, angkatan, kelas),
          FOREIGN KEY (lecturer_user_id) REFERENCES pengguna(id) ON DELETE CASCADE,
          FOREIGN KEY (updated_by) REFERENCES pengguna(id) ON DELETE SET NULL
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS distribusi_periode_status (
          id INT AUTO_INCREMENT PRIMARY KEY,
          jurusan VARCHAR(100) NOT NULL DEFAULT 'Teknik Informatika',
          academic_year VARCHAR(20) NOT NULL,
          semester ENUM('Ganjil', 'Genap') NOT NULL,
          current_step TINYINT NOT NULL DEFAULT 1,
          status ENUM('Draf', 'Diajukan', 'Rapat', 'Ditetapkan') NOT NULL DEFAULT 'Draf',
          updated_by INT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_distribusi_periode (jurusan, academic_year, semester),
          FOREIGN KEY (updated_by) REFERENCES pengguna(id) ON DELETE SET NULL
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS distribusi_koordinator (
          id INT AUTO_INCREMENT PRIMARY KEY,
          course_id INT NOT NULL,
          academic_year VARCHAR(20) NOT NULL,
          semester ENUM('Ganjil', 'Genap') NOT NULL,
          lecturer_user_id INT NULL,
          lecturer_code VARCHAR(20) NULL,
          updated_by INT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_koord (course_id, academic_year, semester),
          FOREIGN KEY (course_id) REFERENCES mata_kuliah(id) ON DELETE CASCADE,
          FOREIGN KEY (lecturer_user_id) REFERENCES pengguna(id) ON DELETE SET NULL,
          FOREIGN KEY (updated_by) REFERENCES pengguna(id) ON DELETE SET NULL
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS distribusi_beban_slot (
          id INT AUTO_INCREMENT PRIMARY KEY,
          course_id INT NOT NULL,
          academic_year VARCHAR(20) NOT NULL,
          semester ENUM('Ganjil', 'Genap') NOT NULL,
          class_key VARCHAR(20) NOT NULL,
          slot_type ENUM('teori', 'praktik') NOT NULL,
          lecturer_user_id INT NULL,
          lecturer_code VARCHAR(20) NULL,
          room_id INT NULL,
          updated_by INT NULL,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_slot (course_id, academic_year, semester, class_key, slot_type),
          FOREIGN KEY (course_id) REFERENCES mata_kuliah(id) ON DELETE CASCADE,
          FOREIGN KEY (lecturer_user_id) REFERENCES pengguna(id) ON DELETE SET NULL,
          FOREIGN KEY (room_id) REFERENCES sarana_prasarana(id) ON DELETE SET NULL,
          FOREIGN KEY (updated_by) REFERENCES pengguna(id) ON DELETE SET NULL
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS kajur_gap_keputusan (
          id INT AUTO_INCREMENT PRIMARY KEY,
          course_id INT NOT NULL,
          academic_year VARCHAR(20) NOT NULL,
          semester ENUM('Ganjil', 'Genap') NOT NULL,
          status ENUM('ditolak_kajur', 'disetujui_catatan', 'rekomendasi_pengembangan') NOT NULL,
          alasan_penolakan TEXT NULL,
          catatan TEXT NULL,
          jenis_rekomendasi VARCHAR(150) NULL,
          keterangan_rekomendasi TEXT NULL,
          assigned_lecturers_json JSON NULL,
          decided_by INT NULL,
          decided_by_name VARCHAR(150) NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uniq_kajur_gap_keputusan (course_id, academic_year, semester),
          FOREIGN KEY (course_id) REFERENCES mata_kuliah(id) ON DELETE CASCADE,
          FOREIGN KEY (decided_by) REFERENCES pengguna(id) ON DELETE SET NULL
        )
      `);
    })().catch((err) => {
      ensureSchemaPromise = null;
      throw err;
    });
  }
  return ensureSchemaPromise;
};

const inferJurusanFromText = (text = '') => {
  const lower = String(text).toLowerCase();
  return JURUSAN_LIST.find((j) => lower.includes(j.toLowerCase())) || '';
};

const stripAcademicTitles = (fullName = '') =>
  String(fullName)
    .replace(
      /\b(Dr\.?|Ir\.?|Prof\.?|S\.T\.?|S\.S\.T\.?|S\.Kom\.?|S\.Si\.?|S\.Pd\.?|M\.Kom\.?|M\.Sc\.?|M\.T\.?|M\.Eng\.?|M\.Pd\.?|M\.Si\.?|M\.Ed\.?)\b/gi,
      ''
    )
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const deriveProdiCode = (prodiName = '') => {
  const direct = PRODI_CODE_BY_NAME[prodiName];
  if (direct) return direct;
  const matched = Object.keys(PRODI_CODE_BY_NAME).find(
    (k) => k.toLowerCase() === String(prodiName).trim().toLowerCase()
  );
  if (matched) return PRODI_CODE_BY_NAME[matched];
  return String(prodiName)
    .replace(/^(D2|D3|D4|S2)\s+/i, '')
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 4);
};

const resolveSekjurJurusan = async (reqUser) => {
  const [rows] = await pool.query(
    'SELECT jurusan, unit, prodi FROM pengguna WHERE id = ? LIMIT 1',
    [reqUser.id]
  );

  const dbUser = rows[0];
  return (
    dbUser?.jurusan ||
    reqUser.jurusan ||
    inferJurusanFromText(`${dbUser?.unit || ''} ${dbUser?.prodi || ''}`) ||
    'Teknik Informatika'
  );
};

const isClassroomCategory = (category = '') =>
  String(category).trim().toLowerCase().includes('ruang kelas');

const isLabOrWorkspaceCategory = (category = '') => {
  const c = String(category).trim().toLowerCase();
  return c.includes('lab') || c.includes('workspace');
};

const buildUniqueLecturerCode = (name, usedCodes) => {
  const cleaned = stripAcademicTitles(name).toLowerCase();
  const known = KNOWN_LECTURER_CODES[cleaned];
  if (known && !usedCodes.has(known)) {
    usedCodes.add(known);
    return known;
  }

  const words = stripAcademicTitles(name).split(' ').filter(Boolean);
  let base =
    words.length >= 2
      ? `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase()
      : (words[0] || 'DS').slice(0, 2).toUpperCase();

  if (!usedCodes.has(base)) {
    usedCodes.add(base);
    return base;
  }

  if (words.length >= 3) {
    const three = `${words[0][0] || ''}${words[1][0] || ''}${words[2][0] || ''}`.toUpperCase();
    if (!usedCodes.has(three)) {
      usedCodes.add(three);
      return three;
    }
  }

  let idx = 2;
  while (usedCodes.has(`${base}${idx}`)) {
    idx += 1;
  }
  const unique = `${base}${idx}`;
  usedCodes.add(unique);
  return unique;
};

const fetchActiveLecturersForJurusan = async (dbConn, jurusan) => {
  const [rows] = await dbConn.query(
    `SELECT id, role, nip, nik, name, email, jurusan, prodi, status
     FROM pengguna
     WHERE role IN ('Dosen', 'KPS', 'Kajur', 'Sekjur')
       AND status = 'Aktif'
       AND (
         LOWER(COALESCE(jurusan, '')) = LOWER(?)
         OR (
           (jurusan IS NULL OR TRIM(jurusan) = '')
           AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
         )
       )
     ORDER BY (role = 'Dosen') DESC, name ASC, id ASC`,
    [jurusan, `%${jurusan}%`]
  );

  // Deduplicate people who hold multiple role accounts (same nik/name)
  const deduped = [];
  const seenKey = new Set();
  for (const row of rows) {
    const cleanName = stripAcademicTitles(row.name).toLowerCase();
    const identityKey =
      row.nik && /^\d+$/.test(String(row.nik).trim())
        ? `nik:${String(row.nik).trim()}`
        : `name:${cleanName}`;
    if (seenKey.has(identityKey)) continue;
    seenKey.add(identityKey);
    deduped.push(row);
  }

  const sortedRows = [...deduped].sort((a, b) => a.name.localeCompare(b.name));
  const usedCodes = new Set();
  const codeByRowId = new Map();

  // Pass 1: assign known canonical lecturer codes first so they are never hijacked
  for (const row of sortedRows) {
    const cleaned = stripAcademicTitles(row.name).toLowerCase();
    const known = KNOWN_LECTURER_CODES[cleaned];
    if (known && !usedCodes.has(known)) {
      usedCodes.add(known);
      codeByRowId.set(row.id, known);
    }
  }

  // Pass 2: assign unique generated codes to remaining lecturers
  return sortedRows.map((row) => ({
    id: row.id,
    code: codeByRowId.get(row.id) || buildUniqueLecturerCode(row.name, usedCodes),
    name: row.name,
    nip: row.nik || row.nip || '',
    role: row.role,
    homeProdi: row.prodi || `D3 ${jurusan}`,
    status: row.status,
  }));
};

// ============================================================================
// 1. TENAGA ADMINISTRASI (TU) JURUSAN
// ============================================================================

const mapTuUserRow = (row, fallbackJurusan) => ({
  id: row.id,
  name: row.name,
  nip: row.nip,
  nik: row.nik,
  username: row.username || '',
  email: row.email,
  jurusan: row.jurusan || inferJurusanFromText(row.unit) || fallbackJurusan,
  unit: row.unit || '',
  status: row.status,
});

const fetchTuUsersByJurusan = async (dbConn, jurusan) => {
  const [rows] = await dbConn.query(
    `SELECT id, role, nip, nik, username, name, email, jurusan, unit, status
     FROM pengguna
     WHERE role = 'Tata Usaha'
       AND (
         LOWER(COALESCE(jurusan, '')) = LOWER(?)
         OR (
           (jurusan IS NULL OR TRIM(jurusan) = '')
           AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
         )
       )
     ORDER BY id ASC`,
    [jurusan, `%${jurusan}%`]
  );

  return rows.map((row) => mapTuUserRow(row, jurusan));
};

const getTuUsers = async (req, res) => {
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const activeTu = tuUsers.find((u) => u.status === 'Aktif') || null;

    return res.json({
      status: 'success',
      jurusan,
      tuUsers,
      activeTu,
    });
  } catch (error) {
    console.error('getTuUsers error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar pengguna TU jurusan.',
    });
  }
};

const getTuCandidates = async (req, res) => {
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const candidates = await fetchTuUsersByJurusan(pool, jurusan);

    return res.json({
      status: 'success',
      jurusan,
      candidates,
    });
  } catch (error) {
    console.error('getTuCandidates error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar akun TU dari Admin.',
    });
  }
};

const createTuUser = async (req, res) => {
  const { userId, name, nipNik, username, email, status, password } =
    req.body || {};
  const normalizedStatus = VALID_STATUSES.includes(status) ? status : 'Aktif';

  if (userId !== undefined && userId !== null && String(userId).trim() !== '') {
    const targetId = Number.parseInt(userId, 10);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Silakan pilih pengguna TU yang valid.',
      });
    }

    try {
      const jurusan = await resolveSekjurJurusan(req.user);
      const [rows] = await pool.query(
        `SELECT id, name, role
         FROM pengguna
         WHERE id = ? AND role = 'Tata Usaha'
         LIMIT 1`,
        [targetId]
      );

      if (!rows[0]) {
        return res.status(404).json({
          status: 'error',
          message:
            'Akun Tenaga Administrasi (TU) tidak ditemukan di data Admin.',
        });
      }

      await pool.query(
        `UPDATE pengguna
         SET jurusan = ?,
             unit = ?,
             status = ?
         WHERE id = ?`,
        [jurusan, `Jurusan ${jurusan}`, normalizedStatus, targetId]
      );

      const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
      const updatedUser = tuUsers.find((u) => u.id === targetId) || null;

      return res.status(201).json({
        status: 'success',
        message: `Tenaga Administrasi "${rows[0].name}" berhasil ditambahkan ke Jurusan ${jurusan}.`,
        jurusan,
        user: updatedUser,
        tuUsers,
      });
    } catch (error) {
      console.error('createTuUser assign error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Gagal menambahkan Tenaga Administrasi (TU) ke jurusan.',
      });
    }
  }

  if (!name?.trim() || !nipNik?.trim() || !email?.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'Nama, NIP/NIK, dan email wajib diisi.',
    });
  }

  const cleanName = name.trim();
  const cleanNip = nipNik.trim();
  const cleanUsername = username?.trim() || null;
  const cleanEmail = email.trim();

  try {
    const jurusan = await resolveSekjurJurusan(req.user);

    const dupConditions = [
      'LOWER(email) = LOWER(?)',
      "(role = 'Tata Usaha' AND nip = ?)",
    ];
    const dupParams = [cleanEmail, cleanNip];

    if (cleanUsername) {
      dupConditions.push('LOWER(username) = LOWER(?)');
      dupParams.push(cleanUsername);
    }

    const [existing] = await pool.query(
      `SELECT id, username, email, role, nip
       FROM pengguna
       WHERE ${dupConditions.join(' OR ')}
       LIMIT 1`,
      dupParams
    );

    if (existing[0]) {
      if (
        cleanUsername &&
        existing[0].username?.toLowerCase() === cleanUsername.toLowerCase()
      ) {
        return res.status(409).json({
          status: 'error',
          message: 'Nama pengguna sudah terdaftar.',
        });
      }
      if (existing[0].email?.toLowerCase() === cleanEmail.toLowerCase()) {
        return res.status(409).json({
          status: 'error',
          message: 'Email sudah terdaftar.',
        });
      }
      return res.status(409).json({
        status: 'error',
        message: 'NIP/NIK untuk peran Tata Usaha sudah terdaftar.',
      });
    }

    const hashedPassword = await bcrypt.hash(password || 'password123', 10);
    const [result] = await pool.query(
      `INSERT INTO pengguna (role, nip, nik, username, name, email, password, jurusan, unit, status, has_competency_record)
       VALUES ('Tata Usaha', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        cleanNip,
        cleanNip,
        cleanUsername,
        cleanName,
        cleanEmail,
        hashedPassword,
        jurusan,
        `Jurusan ${jurusan}`,
        normalizedStatus,
      ]
    );

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const createdUser = tuUsers.find((u) => u.id === result.insertId) || null;

    return res.status(201).json({
      status: 'success',
      message: `Tenaga Administrasi "${cleanName}" berhasil ditambahkan.`,
      jurusan,
      user: createdUser,
      tuUsers,
    });
  } catch (error) {
    console.error('createTuUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan Tenaga Administrasi (TU).',
    });
  }
};

const updateTuUserStatus = async (req, res) => {
  const targetUserId = Number.parseInt(req.params.id, 10);
  const { status } = req.body || {};

  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID pengguna TU tidak valid.',
    });
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Status harus Aktif atau Nonaktif.',
    });
  }

  try {
    const jurusan = await resolveSekjurJurusan(req.user);

    const [targetRows] = await pool.query(
      `SELECT id, name, status
       FROM pengguna
       WHERE id = ?
         AND role = 'Tata Usaha'
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )
       LIMIT 1`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    if (!targetRows[0]) {
      return res.status(404).json({
        status: 'error',
        message: `Pengguna TU tidak ditemukan pada Jurusan ${jurusan}.`,
      });
    }

    await pool.query(
      `UPDATE pengguna
       SET status = ?,
           jurusan = COALESCE(NULLIF(TRIM(jurusan), ''), ?),
           unit = COALESCE(NULLIF(TRIM(unit), ''), ?)
       WHERE id = ?`,
      [status, jurusan, `Jurusan ${jurusan}`, targetUserId]
    );

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const updatedUser = tuUsers.find((u) => u.id === targetUserId) || null;

    return res.json({
      status: 'success',
      message:
        status === 'Aktif'
          ? `${targetRows[0].name} berhasil diaktifkan sebagai TU.`
          : `${targetRows[0].name} berhasil dinonaktifkan.`,
      jurusan,
      user: updatedUser,
      tuUsers,
    });
  } catch (error) {
    console.error('updateTuUserStatus error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui status pengguna TU.',
    });
  }
};

const setActiveTuUser = async (req, res) => {
  const targetUserId = Number.parseInt(req.body?.userId, 10);

  if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Silakan pilih pengguna TU yang valid.',
    });
  }

  let connection;
  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [targetRows] = await connection.query(
      `SELECT id, role, name, jurusan, unit, status
       FROM pengguna
       WHERE id = ?
         AND role = 'Tata Usaha'
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )
       LIMIT 1`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    if (!targetRows[0]) {
      await connection.rollback();
      return res.status(404).json({
        status: 'error',
        message: `Pengguna TU tidak ditemukan pada Jurusan ${jurusan}.`,
      });
    }

    await connection.query(
      `UPDATE pengguna
       SET status = 'Nonaktif'
       WHERE role = 'Tata Usaha'
         AND id <> ?
         AND (
           LOWER(COALESCE(jurusan, '')) = LOWER(?)
           OR (
             (jurusan IS NULL OR TRIM(jurusan) = '')
             AND LOWER(COALESCE(unit, '')) LIKE LOWER(?)
           )
         )`,
      [targetUserId, jurusan, `%${jurusan}%`]
    );

    await connection.query(
      `UPDATE pengguna
       SET status = 'Aktif',
           jurusan = COALESCE(NULLIF(TRIM(jurusan), ''), ?),
           unit = COALESCE(NULLIF(TRIM(unit), ''), ?)
       WHERE id = ?`,
      [jurusan, `Jurusan ${jurusan}`, targetUserId]
    );

    await connection.commit();

    const tuUsers = await fetchTuUsersByJurusan(pool, jurusan);
    const activeTu = tuUsers.find((u) => u.id === targetUserId) || null;

    return res.json({
      status: 'success',
      message: `TU aktif Jurusan ${jurusan} berhasil diperbarui menjadi ${targetRows[0].name}.`,
      jurusan,
      tuUsers,
      activeTu,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('setActiveTuUser error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui TU aktif jurusan.',
    });
  } finally {
    if (connection) connection.release();
  }
};

// ============================================================================
// 2. PRODI & KPS (KELOLA SDM JURUSAN)
// ============================================================================

const ensureInitialProdisForJurusan = async (jurusan) => {
  const [existing] = await pool.query(
    'SELECT id, kode, nama, kps FROM program_studi_jurusan WHERE jurusan = ? ORDER BY id ASC',
    [jurusan]
  );
  if (existing.length > 0) return existing;

  const defaultProdis = getProdisByJurusan(jurusan);
  const [kpsRows] = await pool.query(
    `SELECT name FROM pengguna WHERE jurusan = ? AND role = 'KPS' AND status = 'Aktif' ORDER BY id ASC`,
    [jurusan]
  );

  for (let i = 0; i < defaultProdis.length; i += 1) {
    const nama = defaultProdis[i];
    const kode = deriveProdiCode(nama);
    const defaultKps = kpsRows[i]?.name || 'Belum ditetapkan';
    await pool.query(
      `INSERT IGNORE INTO program_studi_jurusan (jurusan, kode, nama, kps)
       VALUES (?, ?, ?, ?)`,
      [jurusan, kode, nama, defaultKps]
    );
  }

  const [seeded] = await pool.query(
    'SELECT id, kode, nama, kps FROM program_studi_jurusan WHERE jurusan = ? ORDER BY id ASC',
    [jurusan]
  );
  return seeded;
};

const getProdiKpsList = async (req, res) => {
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);
    const prodiList = await ensureInitialProdisForJurusan(jurusan);
    const lecturers = await fetchActiveLecturersForJurusan(pool, jurusan);

    return res.json({
      status: 'success',
      jurusan,
      prodiList,
      kpsCandidates: lecturers.map((l) => l.name),
    });
  } catch (error) {
    console.error('getProdiKpsList error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat daftar Program Studi dan KPS.',
    });
  }
};

const createProdiItem = async (req, res) => {
  const cleanKode = String(req.body?.kode || '')
    .trim()
    .toUpperCase();
  const cleanNama = String(req.body?.nama || '').trim();
  const cleanKps = String(req.body?.kps || '').trim() || 'Belum ditetapkan';

  if (!cleanKode || !cleanNama) {
    return res.status(400).json({
      status: 'error',
      message: 'Kode dan nama program studi wajib diisi.',
    });
  }

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [dup] = await pool.query(
      'SELECT id FROM program_studi_jurusan WHERE jurusan = ? AND UPPER(kode) = ? LIMIT 1',
      [jurusan, cleanKode]
    );
    if (dup[0]) {
      return res.status(409).json({
        status: 'error',
        message: `Kode prodi "${cleanKode}" sudah terdaftar di Jurusan ${jurusan}.`,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO program_studi_jurusan (jurusan, kode, nama, kps)
       VALUES (?, ?, ?, ?)`,
      [jurusan, cleanKode, cleanNama, cleanKps]
    );

    const [prodiList] = await pool.query(
      'SELECT id, kode, nama, kps FROM program_studi_jurusan WHERE jurusan = ? ORDER BY id ASC',
      [jurusan]
    );
    const created = prodiList.find((p) => p.id === result.insertId) || null;

    return res.status(201).json({
      status: 'success',
      message: `Program studi "${cleanNama}" berhasil ditambahkan.`,
      prodi: created,
      prodiList,
    });
  } catch (error) {
    console.error('createProdiItem error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menambahkan Program Studi.',
    });
  }
};

const updateProdiKps = async (req, res) => {
  const prodiId = Number.parseInt(req.params.id, 10);
  const cleanKps = String(req.body?.kps || '').trim();

  if (!Number.isInteger(prodiId) || prodiId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID program studi tidak valid.',
    });
  }

  if (!cleanKps) {
    return res.status(400).json({
      status: 'error',
      message: 'Silakan pilih KPS terlebih dahulu.',
    });
  }

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [existing] = await pool.query(
      'SELECT id FROM program_studi_jurusan WHERE id = ? AND jurusan = ? LIMIT 1',
      [prodiId, jurusan]
    );
    if (!existing[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Program studi tidak ditemukan.',
      });
    }

    await pool.query(
      'UPDATE program_studi_jurusan SET kps = ? WHERE id = ?',
      [cleanKps, prodiId]
    );

    const [prodiList] = await pool.query(
      'SELECT id, kode, nama, kps FROM program_studi_jurusan WHERE jurusan = ? ORDER BY id ASC',
      [jurusan]
    );

    return res.json({
      status: 'success',
      message: 'Ketua Program Studi (KPS) berhasil diperbarui.',
      prodiList,
    });
  } catch (error) {
    console.error('updateProdiKps error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memperbarui KPS.',
    });
  }
};

const importProdiItems = async (req, res) => {
  const prodiItems = Array.isArray(req.body?.prodiItems)
    ? req.body.prodiItems
    : [];

  if (prodiItems.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Tidak ada data Program Studi yang valid untuk diimpor.',
    });
  }

  let connection;
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);
    connection = await pool.getConnection();
    await connection.beginTransaction();

    let insertedCount = 0;
    for (const item of prodiItems) {
      const kode = String(item?.kode || '')
        .trim()
        .toUpperCase();
      const nama = String(item?.nama || '').trim();
      const kps = String(item?.kps || '').trim() || 'Belum ditetapkan';
      if (!kode || !nama) continue;

      const [resInsert] = await connection.query(
        `INSERT IGNORE INTO program_studi_jurusan (jurusan, kode, nama, kps)
         VALUES (?, ?, ?, ?)`,
        [jurusan, kode, nama, kps]
      );
      if (resInsert.affectedRows > 0) insertedCount += 1;
    }

    await connection.commit();

    const [prodiList] = await pool.query(
      'SELECT id, kode, nama, kps FROM program_studi_jurusan WHERE jurusan = ? ORDER BY id ASC',
      [jurusan]
    );

    return res.json({
      status: 'success',
      message: `Berhasil mengimpor ${insertedCount} data Program Studi & KPS.`,
      insertedCount,
      prodiList,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('importProdiItems error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengimpor data Program Studi.',
    });
  } finally {
    if (connection) connection.release();
  }
};

// ============================================================================
// 3. PEMETAAN DOSEN WALI
// ============================================================================

const fetchDosenWaliPayload = async (jurusan, academicYear) => {
  await ensureSekjurSchema();
  const lecturers = await fetchActiveLecturersForJurusan(pool, jurusan);

  const [compRows] = await pool.query(
    `SELECT lecturer_nip, COUNT(DISTINCT course_name) AS filled_count
     FROM nilai_kompetensi_pengajar
     WHERE jurusan = ? AND academic_year = ? AND status = 'Terisi'
     GROUP BY lecturer_nip`,
    [jurusan, academicYear]
  );
  const compCountByNip = new Map(
    compRows.map((r) => [String(r.lecturer_nip || '').trim(), Number(r.filled_count) || 0])
  );

  const [mappingRows] = await pool.query(
    `SELECT id, prodi, prodi_code, angkatan, kelas, lecturer_user_id, finished_2026
     FROM pemetaan_dosen_wali
     WHERE jurusan = ? AND academic_year = ?
     ORDER BY prodi_code ASC, angkatan DESC, kelas ASC`,
    [jurusan, academicYear]
  );

  const classesByLecturerId = new Map();
  for (const m of mappingRows) {
    if (!classesByLecturerId.has(m.lecturer_user_id)) {
      classesByLecturerId.set(m.lecturer_user_id, []);
    }
    const suffix = m.finished_2026 ? ' • selesai 2026' : '';
    classesByLecturerId.get(m.lecturer_user_id).push({
      id: m.id,
      dbId: m.id,
      prodi: m.prodi,
      prodiCode: m.prodi_code,
      angkatan: m.angkatan,
      kelas: m.kelas,
      label: `${m.prodi_code} ${m.angkatan} • Kelas ${m.kelas}${suffix}`,
      finished2026: Boolean(m.finished_2026),
    });
  }

  return lecturers.map((l) => {
    const classes = classesByLecturerId.get(l.id) || [];
    const compCount = compCountByNip.get(String(l.nip || '').trim()) || 0;
    return {
      id: l.id,
      name: l.name,
      nip: l.nip,
      homeProdi: l.homeProdi,
      kompetensiCount: compCount,
      isCandidate: compCount > 0 || classes.length === 0,
      classes,
    };
  });
};

const getDosenWaliData = async (req, res) => {
  const academicYear = String(req.query?.academicYear || '2026/2027').trim();

  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const lecturers = await fetchDosenWaliPayload(jurusan, academicYear);

    return res.json({
      status: 'success',
      jurusan,
      academicYear,
      lecturers,
    });
  } catch (error) {
    console.error('getDosenWaliData error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data pemetaan dosen wali.',
    });
  }
};

const assignDosenWali = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const prodi = String(req.body?.prodi || '').trim();
  const angkatan = String(req.body?.angkatan || '').trim();
  const kelas = String(req.body?.kelas || '').trim();
  const lecturerId = Number.parseInt(req.body?.lecturerId, 10);

  if (!prodi || !angkatan || !kelas || !Number.isInteger(lecturerId) || lecturerId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Prodi, angkatan, kelas, dan dosen wali wajib dipilih.',
    });
  }

  const finished2026 = angkatan === '2023' ? 1 : 0;
  const prodiCode = deriveProdiCode(prodi);

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [lectRows] = await pool.query(
      `SELECT id, name FROM pengguna WHERE id = ? AND status = 'Aktif' LIMIT 1`,
      [lecturerId]
    );
    if (!lectRows[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Dosen wali yang dipilih tidak ditemukan.',
      });
    }

    const [existingRows] = await pool.query(
      `SELECT m.lecturer_user_id, p.name AS prev_name
       FROM pemetaan_dosen_wali m
       INNER JOIN pengguna p ON p.id = m.lecturer_user_id
       WHERE m.jurusan = ? AND m.academic_year = ? AND m.prodi_code = ? AND m.angkatan = ? AND m.kelas = ?
       LIMIT 1`,
      [jurusan, academicYear, prodiCode, angkatan, kelas]
    );

    const existing = existingRows[0];
    if (existing && Number(existing.lecturer_user_id) === lecturerId) {
      return res.status(409).json({
        status: 'error',
        message: `${prodiCode} ${angkatan} • Kelas ${kelas} sudah diwalikan kepada ${lectRows[0].name}.`,
      });
    }

    await pool.query(
      `INSERT INTO pemetaan_dosen_wali
         (jurusan, academic_year, prodi, prodi_code, angkatan, kelas, lecturer_user_id, finished_2026, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         prodi = VALUES(prodi),
         lecturer_user_id = VALUES(lecturer_user_id),
         finished_2026 = VALUES(finished_2026),
         updated_by = VALUES(updated_by)`,
      [
        jurusan,
        academicYear,
        prodi,
        prodiCode,
        angkatan,
        kelas,
        lecturerId,
        finished2026,
        req.user.id,
      ]
    );

    const lecturers = await fetchDosenWaliPayload(jurusan, academicYear);
    const classLabel = `${prodiCode} ${angkatan} • Kelas ${kelas}`;

    return res.json({
      status: 'success',
      message: existing?.prev_name
        ? `${classLabel} ditetapkan ke ${lectRows[0].name} (dipindahkan dari ${existing.prev_name}).`
        : `${classLabel} berhasil ditetapkan ke ${lectRows[0].name}.`,
      lecturers,
    });
  } catch (error) {
    console.error('assignDosenWali error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan penetapan dosen wali.',
    });
  }
};

const removeDosenWali = async (req, res) => {
  const mappingId = Number.parseInt(req.params.id, 10);
  const academicYear = String(req.query?.academicYear || '2026/2027').trim();

  if (!Number.isInteger(mappingId) || mappingId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID penugasan kelas wali tidak valid.',
    });
  }

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [delResult] = await pool.query(
      'DELETE FROM pemetaan_dosen_wali WHERE id = ? AND jurusan = ?',
      [mappingId, jurusan]
    );

    if (delResult.affectedRows === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Penugasan kelas wali tidak ditemukan.',
      });
    }

    const lecturers = await fetchDosenWaliPayload(jurusan, academicYear);

    return res.json({
      status: 'success',
      message: 'Penugasan kelas wali berhasil dilepas.',
      lecturers,
    });
  } catch (error) {
    console.error('removeDosenWali error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal melepas penugasan kelas wali.',
    });
  }
};

const importDosenWaliItems = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const assignments = Array.isArray(req.body?.assignments)
    ? req.body.assignments
    : [];

  if (assignments.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Tidak ada data pemetaan dosen wali untuk diimpor.',
    });
  }

  let connection;
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);
    connection = await pool.getConnection();
    await connection.beginTransaction();

    let appliedCount = 0;
    for (const item of assignments) {
      const prodi = String(item?.prodi || '').trim();
      const angkatan = String(item?.angkatan || '').trim();
      const kelas = String(item?.kelas || '').trim();
      const lecturerId = Number.parseInt(item?.lecturerId, 10);
      if (!prodi || !angkatan || !kelas || !Number.isInteger(lecturerId) || lecturerId <= 0) {
        continue;
      }

      const prodiCode = deriveProdiCode(prodi);
      const finished2026 = angkatan === '2023' ? 1 : 0;

      await connection.query(
        `INSERT INTO pemetaan_dosen_wali
           (jurusan, academic_year, prodi, prodi_code, angkatan, kelas, lecturer_user_id, finished_2026, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           prodi = VALUES(prodi),
           lecturer_user_id = VALUES(lecturer_user_id),
           finished_2026 = VALUES(finished_2026),
           updated_by = VALUES(updated_by)`,
        [
          jurusan,
          academicYear,
          prodi,
          prodiCode,
          angkatan,
          kelas,
          lecturerId,
          finished2026,
          req.user.id,
        ]
      );
      appliedCount += 1;
    }

    await connection.commit();
    const lecturers = await fetchDosenWaliPayload(jurusan, academicYear);

    return res.json({
      status: 'success',
      message: `${appliedCount} pemetaan dosen wali berhasil diimpor ke database.`,
      appliedCount,
      lecturers,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('importDosenWaliItems error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengimpor pemetaan dosen wali.',
    });
  } finally {
    if (connection) connection.release();
  }
};

// ============================================================================
// 4. DISTRIBUSI BEBAN PENGAJAR & RUANG PER MATA KULIAH (TERINTEGRASI LABORAN)
// ============================================================================

const emptyClassSlotMap = () => ({
  A: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
  B: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
  C: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
  D: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
  E: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
  Batamindo: { teori: null, teoriUserId: null, praktik: null, praktikUserId: null, teoriRoomId: null, praktikRoomId: null },
});

const fetchDistribusiBebanPayload = async (jurusan, academicYear, semester) => {
  await ensureSekjurSchema();
  const semMod = semester === 'Genap' ? 0 : 1;

  // 1. Live rooms from Laboran's sarana_prasarana table
  const [roomRows] = await pool.query(
    `SELECT id, jurusan, code, name, category, facilities, capacity, building, floor, status
     FROM sarana_prasarana
     WHERE jurusan = ?
     ORDER BY category ASC, code ASC`,
    [jurusan]
  );

  const rooms = roomRows.map((r) => ({
    id: r.id,
    jurusan: r.jurusan,
    code: r.code,
    name: r.name,
    category: r.category,
    facilities: r.facilities || '',
    capacity: Number(r.capacity) || 0,
    building: r.building,
    floor: Number(r.floor) || 1,
    status: r.status,
    isBroken: r.status === 'rusak',
    isIssue: r.status === 'bermasalah',
    isClassroom: isClassroomCategory(r.category),
    isLabOrWorkspace: isLabOrWorkspaceCategory(r.category),
  }));

  // 2. Active lecturers from pengguna table
  const lecturers = await fetchActiveLecturersForJurusan(pool, jurusan);
  const lecturerById = new Map(lecturers.map((l) => [l.id, l]));
  const lecturerByCode = new Map(lecturers.map((l) => [l.code, l]));

  // 3. Period workflow status
  const [periodRows] = await pool.query(
    `SELECT current_step, status
     FROM distribusi_periode_status
     WHERE jurusan = ? AND academic_year = ? AND semester = ?
     LIMIT 1`,
    [jurusan, academicYear, semester]
  );
  const currentStep = Number(periodRows[0]?.current_step) || 1;
  const workflowStatus = periodRows[0]?.status || 'Draf';

  // 4. Courses from mata_kuliah table
  const [courseRows] = await pool.query(
    `SELECT id, code, name, description, semester, sks, sesi_teori, sesi_praktik,
            teori_luring, teori_daring, praktik_luring, praktik_daring,
            peserta, kelas_teori_luring, kelas_praktik_luring, peralatan,
            prodi, jurusan, academic_year, curriculum
     FROM mata_kuliah
     WHERE jurusan = ?
       AND academic_year = ?
       AND MOD(semester, 2) = ?
     ORDER BY prodi ASC, semester ASC, id ASC`,
    [jurusan, academicYear, semMod]
  );

  if (courseRows.length === 0) {
    return {
      jurusan,
      academicYear,
      semester,
      currentStep,
      workflowStatus,
      lecturers,
      rooms,
      courses: [],
    };
  }

  const courseIds = courseRows.map((c) => c.id);

  // 5. Saved koordinator + slots
  const [koordRows] = await pool.query(
    `SELECT course_id, lecturer_user_id, lecturer_code
     FROM distribusi_koordinator
     WHERE academic_year = ? AND semester = ? AND course_id IN (?)`,
    [academicYear, semester, courseIds]
  );

  const koordByCourseId = new Map();
  for (const k of koordRows) {
    const matchedLect =
      (k.lecturer_user_id && lecturerById.get(k.lecturer_user_id)) ||
      (k.lecturer_code && lecturerByCode.get(k.lecturer_code)) ||
      null;
    koordByCourseId.set(k.course_id, {
      code: matchedLect?.code || k.lecturer_code || null,
      userId: matchedLect?.id || k.lecturer_user_id || null,
    });
  }

  const [slotRows] = await pool.query(
    `SELECT course_id, class_key, slot_type, lecturer_user_id, lecturer_code, room_id
     FROM distribusi_beban_slot
     WHERE academic_year = ? AND semester = ? AND course_id IN (?)`,
    [academicYear, semester, courseIds]
  );

  const slotsByCourseId = new Map();
  for (const s of slotRows) {
    if (!slotsByCourseId.has(s.course_id)) {
      slotsByCourseId.set(s.course_id, emptyClassSlotMap());
    }
    const clsMap = slotsByCourseId.get(s.course_id);
    if (!clsMap[s.class_key]) continue;

    const matchedLect =
      (s.lecturer_user_id && lecturerById.get(s.lecturer_user_id)) ||
      (s.lecturer_code && lecturerByCode.get(s.lecturer_code)) ||
      null;

    if (s.slot_type === 'teori') {
      clsMap[s.class_key].teori = matchedLect?.code || s.lecturer_code || null;
      clsMap[s.class_key].teoriUserId = matchedLect?.id || s.lecturer_user_id || null;
      clsMap[s.class_key].teoriRoomId = s.room_id ? Number(s.room_id) : null;
    } else if (s.slot_type === 'praktik') {
      clsMap[s.class_key].praktik = matchedLect?.code || s.lecturer_code || null;
      clsMap[s.class_key].praktikUserId = matchedLect?.id || s.lecturer_user_id || null;
      clsMap[s.class_key].praktikRoomId = s.room_id ? Number(s.room_id) : null;
    }
  }

  // 6. Kajur review decisions for these courses
  const [decisionRows] = await pool.query(
    `SELECT course_id, status, alasan_penolakan, catatan, jenis_rekomendasi,
            keterangan_rekomendasi, assigned_lecturers_json, decided_by_name, updated_at
     FROM kajur_gap_keputusan
     WHERE academic_year = ? AND semester = ? AND course_id IN (?)`,
    [academicYear, semester, courseIds]
  );

  const decisionByCourseId = new Map();
  for (const d of decisionRows) {
    let assignedLecturers = [];
    if (d.assigned_lecturers_json) {
      try {
        const parsed =
          typeof d.assigned_lecturers_json === 'string'
            ? JSON.parse(d.assigned_lecturers_json)
            : d.assigned_lecturers_json;
        if (Array.isArray(parsed)) assignedLecturers = parsed;
      } catch {
        assignedLecturers = [];
      }
    }
    decisionByCourseId.set(d.course_id, {
      status: d.status,
      alasanPenolakan: d.alasan_penolakan || '',
      catatan: d.catatan || '',
      jenisRekomendasi: d.jenis_rekomendasi || '',
      keteranganRekomendasi: d.keterangan_rekomendasi || '',
      assignedLecturers,
      decidedByName: d.decided_by_name || '',
      updatedAt: d.updated_at,
    });
  }

  // 7. Real competency scores for recommendation lookup
  const [compRows] = await pool.query(
    `SELECT lecturer_name, lecturer_nip, prodi, course_name, score
     FROM nilai_kompetensi_pengajar
     WHERE jurusan = ? AND academic_year = ? AND semester = ? AND status = 'Terisi' AND score IS NOT NULL
     ORDER BY score DESC, id ASC`,
    [jurusan, academicYear, semester]
  );

  const courses = courseRows.map((row) => {
    const sksTeori = Number(row.sesi_teori || 0);
    const sksPraktikum = Number(row.sesi_praktik || 0);
    const teoriKelas = Number(row.teori_luring ?? sksTeori);
    const teoriOnline = Number(row.teori_daring || 0);
    const praktikJam = Number(row.praktik_luring ?? sksPraktikum) * 2 + Number(row.praktik_daring || 0) * 2;
    const savedKoord = koordByCourseId.get(row.id);

    // Rank competent lecturers for this course from nilai_kompetensi_pengajar (ordered by score DESC)
    const normalizedCourseName = String(row.name || '').trim().toLowerCase();
    const matchingScores = compRows.filter((c) => {
      const cName = String(c.course_name || '').trim().toLowerCase();
      return (
        cName === normalizedCourseName ||
        (normalizedCourseName.includes('pilihan') && cName.includes('pilihan'))
      );
    });
    // Prefer scores from the exact same prodi first while keeping score DESC order
    matchingScores.sort((a, b) => {
      const aSameProdi = String(a.prodi || '').trim() === String(row.prodi || '').trim() ? 1 : 0;
      const bSameProdi = String(b.prodi || '').trim() === String(row.prodi || '').trim() ? 1 : 0;
      if (Number(b.score) !== Number(a.score)) return Number(b.score) - Number(a.score);
      return bSameProdi - aSameProdi;
    });

    const recommendedCandidates = [];
    const seenRecIds = new Set();
    for (const sRow of matchingScores) {
      const matched = lecturers.find(
        (l) =>
          String(l.nip) === String(sRow.lecturer_nip) ||
          stripAcademicTitles(l.name).toLowerCase() ===
            stripAcademicTitles(sRow.lecturer_name).toLowerCase()
      );
      if (matched && !seenRecIds.has(matched.id)) {
        seenRecIds.add(matched.id);
        recommendedCandidates.push({
          id: matched.id,
          code: matched.code,
          score: Number(sRow.score),
        });
      }
    }

    const bestLect = recommendedCandidates[0] || null;

    const classes = slotsByCourseId.get(row.id) || emptyClassSlotMap();

    // Enforce slot eligibility strictly against course composition
    const hasTeori = teoriKelas + teoriOnline > 0;
    const hasPraktik = praktikJam > 0;
    for (const clsKey of VALID_CLASS_KEYS) {
      if (!hasTeori) {
        classes[clsKey].teori = null;
        classes[clsKey].teoriUserId = null;
        classes[clsKey].teoriRoomId = null;
      }
      if (!hasPraktik) {
        classes[clsKey].praktik = null;
        classes[clsKey].praktikUserId = null;
        classes[clsKey].praktikRoomId = null;
      }
    }

    const strongCompetentCount = recommendedCandidates.filter(
      (c) => c.score >= 3
    ).length;

    return {
      id: row.id,
      prodi: row.prodi,
      jurusan: row.jurusan,
      academicYear: row.academic_year,
      curriculum: row.curriculum,
      semester: Number(row.semester),
      code: row.code,
      name: row.name,
      description: row.description || '',
      sks: Number(row.sks) || sksTeori + sksPraktikum,
      sksTeori,
      sksPraktikum,
      sesiTeori: sksTeori,
      sesiPraktik: sksPraktikum,
      teoriLuring: Number(row.teori_luring ?? sksTeori),
      teoriDaring: Number(row.teori_daring || 0),
      praktikLuring: Number(row.praktik_luring ?? sksPraktikum),
      praktikDaring: Number(row.praktik_daring || 0),
      peserta: Number(row.peserta ?? 90),
      kelasTeoriLuring: Number(row.kelas_teori_luring ?? 3),
      kelasPraktikLuring: Number(row.kelas_praktik_luring ?? 3),
      peralatan: row.peralatan || '',
      teoriKelas,
      teoriOnline,
      praktikJam,
      koord: savedKoord?.code || null,
      koordUserId: savedKoord?.userId || null,
      classes,
      kajurDecision: decisionByCourseId.get(row.id) || null,
      dosenKompeten: strongCompetentCount,
      kandidatRekomendasi: strongCompetentCount,
      recommendedCode: bestLect?.code || savedKoord?.code || null,
      recommendedCandidates,
    };
  });

  return {
    jurusan,
    academicYear,
    semester,
    currentStep,
    workflowStatus,
    lecturers,
    rooms,
    courses,
  };
};

const getDistribusiBeban = async (req, res) => {
  const academicYear = String(req.query?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.query?.semester)
    ? req.query.semester
    : 'Ganjil';

  try {
    const jurusan = await resolveSekjurJurusan(req.user);
    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      ...payload,
    });
  } catch (error) {
    console.error('getDistribusiBeban error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal memuat data distribusi beban pengajar.',
    });
  }
};

const validateSingleLecturerInput = (rawCode) => {
  if (rawCode === null || rawCode === undefined || String(rawCode).trim() === '') {
    return null;
  }
  const clean = String(rawCode).trim().toUpperCase();
  if (/[\s,;]+/.test(clean)) {
    throw new Error('Tidak boleh memasukkan lebih dari satu dosen dalam satu slot.');
  }
  return clean;
};

const saveDistribusiKoordinator = async (req, res) => {
  const courseId = Number.parseInt(req.body?.courseId, 10);
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID mata kuliah tidak valid.',
    });
  }

  let lecturerCode = null;
  try {
    lecturerCode = validateSingleLecturerInput(req.body?.koord);
  } catch (err) {
    return res.status(400).json({ status: 'error', message: err.message });
  }

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [courseRows] = await pool.query(
      'SELECT id, code, name FROM mata_kuliah WHERE id = ? AND jurusan = ? LIMIT 1',
      [courseId, jurusan]
    );
    if (!courseRows[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Mata kuliah tidak ditemukan.',
      });
    }

    const lecturers = await fetchActiveLecturersForJurusan(pool, jurusan);
    const matchedLect = lecturerCode
      ? lecturers.find((l) => l.code === lecturerCode)
      : null;

    if (lecturerCode && !matchedLect) {
      return res.status(400).json({
        status: 'error',
        message: `Dosen dengan kode "${lecturerCode}" tidak ditemukan di database.`,
      });
    }

    await pool.query(
      `INSERT INTO distribusi_koordinator
         (course_id, academic_year, semester, lecturer_user_id, lecturer_code, updated_by)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         lecturer_user_id = VALUES(lecturer_user_id),
         lecturer_code = VALUES(lecturer_code),
         updated_by = VALUES(updated_by)`,
      [
        courseId,
        academicYear,
        semester,
        matchedLect?.id || null,
        matchedLect?.code || null,
        req.user.id,
      ]
    );

    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message: matchedLect
        ? `Koordinator ${courseRows[0].code} ditetapkan ke ${matchedLect.code}.`
        : `Koordinator ${courseRows[0].code} dikosongkan.`,
      ...payload,
    });
  } catch (error) {
    console.error('saveDistribusiKoordinator error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan dosen koordinator.',
    });
  }
};

const saveDistribusiSlot = async (req, res) => {
  const courseId = Number.parseInt(req.body?.courseId, 10);
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';
  const classKey = String(req.body?.classKey || '').trim();
  const slotType = String(req.body?.slotType || '').trim();
  const hasLecturerField = Object.prototype.hasOwnProperty.call(
    req.body || {},
    'lecturerCode'
  );
  const hasRoomField = Object.prototype.hasOwnProperty.call(
    req.body || {},
    'roomId'
  );
  const hasKoordField = Object.prototype.hasOwnProperty.call(
    req.body || {},
    'koord'
  );

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID mata kuliah tidak valid.',
    });
  }

  if (!VALID_CLASS_KEYS.includes(classKey)) {
    return res.status(400).json({
      status: 'error',
      message: `Kelas "${classKey}" tidak valid.`,
    });
  }

  if (slotType !== 'teori' && slotType !== 'praktik') {
    return res.status(400).json({
      status: 'error',
      message: 'Jenis slot harus teori atau praktik.',
    });
  }

  let connection;
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [courseRows] = await pool.query(
      `SELECT id, code, name, sesi_teori, sesi_praktik, teori_luring, teori_daring, praktik_luring, praktik_daring
       FROM mata_kuliah
       WHERE id = ? AND jurusan = ?
       LIMIT 1`,
      [courseId, jurusan]
    );
    const course = courseRows[0];
    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Mata kuliah tidak ditemukan.',
      });
    }

    const teoriTotal =
      Number(course.teori_luring ?? course.sesi_teori ?? 0) +
      Number(course.teori_daring || 0);
    const praktikTotal =
      Number(course.praktik_luring ?? course.sesi_praktik ?? 0) +
      Number(course.praktik_daring || 0);

    if (slotType === 'teori' && teoriTotal <= 0) {
      return res.status(400).json({
        status: 'error',
        message: `${course.name} memiliki Teori 0 jam sehingga tidak memiliki slot Teori.`,
      });
    }
    if (slotType === 'praktik' && praktikTotal <= 0) {
      return res.status(400).json({
        status: 'error',
        message: `${course.name} memiliki Praktik 0 jam sehingga tidak memiliki slot Praktikum.`,
      });
    }

    const lecturers = await fetchActiveLecturersForJurusan(pool, jurusan);

    // Existing slot values to preserve unchanged fields
    const [existingSlotRows] = await pool.query(
      `SELECT lecturer_user_id, lecturer_code, room_id
       FROM distribusi_beban_slot
       WHERE course_id = ? AND academic_year = ? AND semester = ? AND class_key = ? AND slot_type = ?
       LIMIT 1`,
      [courseId, academicYear, semester, classKey, slotType]
    );
    const existingSlot = existingSlotRows[0] || {
      lecturer_user_id: null,
      lecturer_code: null,
      room_id: null,
    };

    let nextLecturerUserId = existingSlot.lecturer_user_id;
    let nextLecturerCode = existingSlot.lecturer_code;

    if (hasLecturerField) {
      let cleanCode = null;
      try {
        cleanCode = validateSingleLecturerInput(req.body.lecturerCode);
      } catch (err) {
        return res.status(400).json({ status: 'error', message: err.message });
      }
      if (!cleanCode) {
        nextLecturerUserId = null;
        nextLecturerCode = null;
      } else {
        const matched = lecturers.find((l) => l.code === cleanCode);
        if (!matched) {
          return res.status(400).json({
            status: 'error',
            message: `Dosen dengan kode "${cleanCode}" tidak ditemukan di database.`,
          });
        }
        nextLecturerUserId = matched.id;
        nextLecturerCode = matched.code;
      }
    }

    let nextRoomId = existingSlot.room_id;
    if (hasRoomField) {
      const rawRoom = req.body.roomId;
      if (rawRoom === null || rawRoom === undefined || String(rawRoom).trim() === '') {
        nextRoomId = null;
      } else {
        const parsedRoomId = Number.parseInt(rawRoom, 10);
        if (!Number.isInteger(parsedRoomId) || parsedRoomId <= 0) {
          return res.status(400).json({
            status: 'error',
            message: 'ID ruangan tidak valid.',
          });
        }

        const [roomRows] = await pool.query(
          'SELECT id, code, name, category, status, jurusan FROM sarana_prasarana WHERE id = ? AND jurusan = ? LIMIT 1',
          [parsedRoomId, jurusan]
        );
        const room = roomRows[0];
        if (!room) {
          return res.status(404).json({
            status: 'error',
            message: 'Ruangan tidak ditemukan pada data Sarpras Laboran.',
          });
        }
        if (room.status === 'rusak') {
          return res.status(400).json({
            status: 'error',
            message: `Ruangan "${room.code}" berstatus Rusak dan tidak dapat dipilih.`,
          });
        }
        if (slotType === 'teori' && !isClassroomCategory(room.category)) {
          return res.status(400).json({
            status: 'error',
            message: `Slot Teori hanya dapat memilih Ruang Kelas (bukan ${room.category}).`,
          });
        }
        if (slotType === 'praktik' && !isLabOrWorkspaceCategory(room.category)) {
          return res.status(400).json({
            status: 'error',
            message: `Slot Praktikum hanya dapat memilih Lab Komputer atau Workspace (bukan ${room.category}).`,
          });
        }

        nextRoomId = room.id;
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO distribusi_beban_slot
         (course_id, academic_year, semester, class_key, slot_type, lecturer_user_id, lecturer_code, room_id, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         lecturer_user_id = VALUES(lecturer_user_id),
         lecturer_code = VALUES(lecturer_code),
         room_id = VALUES(room_id),
         updated_by = VALUES(updated_by)`,
      [
        courseId,
        academicYear,
        semester,
        classKey,
        slotType,
        nextLecturerUserId,
        nextLecturerCode,
        nextRoomId,
        req.user.id,
      ]
    );

    if (hasKoordField) {
      let cleanKoord = null;
      try {
        cleanKoord = validateSingleLecturerInput(req.body.koord);
      } catch (err) {
        await connection.rollback();
        return res.status(400).json({ status: 'error', message: err.message });
      }
      const matchedKoord = cleanKoord
        ? lecturers.find((l) => l.code === cleanKoord)
        : null;
      await connection.query(
        `INSERT INTO distribusi_koordinator
           (course_id, academic_year, semester, lecturer_user_id, lecturer_code, updated_by)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           lecturer_user_id = VALUES(lecturer_user_id),
           lecturer_code = VALUES(lecturer_code),
           updated_by = VALUES(updated_by)`,
        [
          courseId,
          academicYear,
          semester,
          matchedKoord?.id || null,
          matchedKoord?.code || null,
          req.user.id,
        ]
      );
    }

    await connection.commit();

    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message: 'Perubahan distribusi beban berhasil disimpan ke database.',
      ...payload,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('saveDistribusiSlot error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan slot distribusi beban.',
    });
  } finally {
    if (connection) connection.release();
  }
};

const saveDistribusiDraft = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    await pool.query(
      `INSERT INTO distribusi_periode_status (jurusan, academic_year, semester, current_step, status, updated_by)
       VALUES (?, ?, ?, 1, 'Draf', ?)
       ON DUPLICATE KEY UPDATE
         updated_by = VALUES(updated_by)`,
      [jurusan, academicYear, semester, req.user.id]
    );

    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message: 'Draf distribusi beban pengajar berhasil disimpan ke database!',
      ...payload,
    });
  } catch (error) {
    console.error('saveDistribusiDraft error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan draf distribusi beban.',
    });
  }
};

const submitDistribusiToKajur = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    await pool.query(
      `INSERT INTO distribusi_periode_status (jurusan, academic_year, semester, current_step, status, updated_by)
       VALUES (?, ?, ?, 2, 'Diajukan', ?)
       ON DUPLICATE KEY UPDATE
         current_step = IF(current_step < 2, 2, current_step),
         status = IF(status = 'Draf', 'Diajukan', status),
         updated_by = VALUES(updated_by)`,
      [jurusan, academicYear, semester, req.user.id]
    );

    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message: 'Usulan distribusi beban pengajar berhasil diajukan ke Kajur!',
      ...payload,
    });
  } catch (error) {
    console.error('submitDistribusiToKajur error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengajukan usulan distribusi beban ke Kajur.',
    });
  }
};

const applyDistribusiRecommendation = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';
  const prodiFilter = String(req.body?.prodi || 'Semua Prodi').trim();

  let connection;
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);
    const snapshot = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    const targetCourses =
      prodiFilter && prodiFilter !== 'Semua Prodi'
        ? snapshot.courses.filter((c) => c.prodi === prodiFilter)
        : snapshot.courses;

    if (targetCourses.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Tidak ada data mata kuliah pada periode ini.',
      });
    }

    const lecturerByCode = new Map(snapshot.lecturers.map((l) => [l.code, l]));

    // Eligible Laboran room pools (never assign broken rooms; prefer healthy rooms before bermasalah)
    const eligibleClassroomRooms = snapshot.rooms.filter(
      (r) => r.isClassroom && !r.isBroken
    );
    const healthyClassrooms = eligibleClassroomRooms.filter((r) => !r.isIssue);
    const classroomPool =
      healthyClassrooms.length > 0 ? healthyClassrooms : eligibleClassroomRooms;

    const eligibleLabRooms = snapshot.rooms.filter(
      (r) => r.isLabOrWorkspace && !r.isBroken
    );
    const healthyLabs = eligibleLabRooms.filter((r) => !r.isIssue);
    const labPool = healthyLabs.length > 0 ? healthyLabs : eligibleLabRooms;

    // Track current slot load per lecturer & room so recommendations balance usage fairly
    const lecturerSlotLoad = new Map(snapshot.lecturers.map((l) => [l.code, 0]));
    const roomSlotLoad = new Map(snapshot.rooms.map((r) => [Number(r.id), 0]));
    for (const course of snapshot.courses) {
      for (const clsKey of VALID_CLASS_KEYS) {
        const clsData = course.classes?.[clsKey] || {};
        if (clsData.teori && lecturerSlotLoad.has(clsData.teori)) {
          lecturerSlotLoad.set(clsData.teori, lecturerSlotLoad.get(clsData.teori) + 1);
        }
        if (clsData.praktik && lecturerSlotLoad.has(clsData.praktik)) {
          lecturerSlotLoad.set(clsData.praktik, lecturerSlotLoad.get(clsData.praktik) + 1);
        }
        if (clsData.teoriRoomId && roomSlotLoad.has(Number(clsData.teoriRoomId))) {
          roomSlotLoad.set(
            Number(clsData.teoriRoomId),
            roomSlotLoad.get(Number(clsData.teoriRoomId)) + 1
          );
        }
        if (clsData.praktikRoomId && roomSlotLoad.has(Number(clsData.praktikRoomId))) {
          roomSlotLoad.set(
            Number(clsData.praktikRoomId),
            roomSlotLoad.get(Number(clsData.praktikRoomId)) + 1
          );
        }
      }
    }

    const pickLowestLoadCandidate = (poolCodes) => {
      if (!poolCodes || poolCodes.length === 0) return null;
      let chosen = poolCodes[0];
      let minLoad = lecturerSlotLoad.get(chosen) ?? 0;
      for (const code of poolCodes) {
        const load = lecturerSlotLoad.get(code) ?? 0;
        if (load < minLoad) {
          minLoad = load;
          chosen = code;
        }
      }
      return chosen;
    };

    const pickLowestLoadRoom = (roomPool) => {
      if (!roomPool || roomPool.length === 0) return null;
      let chosen = roomPool[0];
      let minLoad = roomSlotLoad.get(Number(chosen.id)) ?? 0;
      for (const room of roomPool) {
        const load = roomSlotLoad.get(Number(room.id)) ?? 0;
        if (load < minLoad) {
          minLoad = load;
          chosen = room;
        }
      }
      return chosen;
    };

    connection = await pool.getConnection();
    await connection.beginTransaction();

    let updatedCount = 0;

    for (const course of targetCourses) {
      const hasTeori = course.teoriKelas + course.teoriOnline > 0;
      const hasPraktik = course.praktikJam > 0;

      // Priority 1: Competent lecturers (score >= 3) from rekap kompetensi, else any scored candidate
      const scored = Array.isArray(course.recommendedCandidates)
        ? course.recommendedCandidates
        : [];
      const strongCandidates = scored.filter((c) => c.score >= 3);
      const competentPool =
        strongCandidates.length > 0
          ? strongCandidates.map((c) => c.code)
          : scored.map((c) => c.code);

      // Fallback pool: active lecturers matching homeProdi or all active lecturers in jurusan
      const prodiLectCodes = snapshot.lecturers
        .filter((l) => String(l.homeProdi || '').trim() === String(course.prodi || '').trim())
        .map((l) => l.code);
      const allLectCodes = snapshot.lecturers.map((l) => l.code);
      const candidatePool =
        competentPool.length > 0
          ? competentPool
          : prodiLectCodes.length > 0
            ? prodiLectCodes
            : allLectCodes;

      // 1. Assign Koordinator if empty (top competent lecturer or current koord or lowest load)
      let currentKoordCode = course.koord;
      if (!currentKoordCode) {
        const koordCandidateCode =
          competentPool[0] || pickLowestLoadCandidate(candidatePool);
        const matchedKoord = koordCandidateCode
          ? lecturerByCode.get(koordCandidateCode)
          : null;
        if (matchedKoord) {
          await connection.query(
            `INSERT INTO distribusi_koordinator
               (course_id, academic_year, semester, lecturer_user_id, lecturer_code, updated_by)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               lecturer_user_id = VALUES(lecturer_user_id),
               lecturer_code = VALUES(lecturer_code),
               updated_by = VALUES(updated_by)`,
            [
              course.id,
              academicYear,
              semester,
              matchedKoord.id,
              matchedKoord.code,
              req.user.id,
            ]
          );
          currentKoordCode = matchedKoord.code;
          updatedCount += 1;
        }
      }

      // 2. Fill all empty Teori and Praktikum lecturer & room slots across every class (A, B, C, D, E, Batamindo)
      const slotSpecs = [
        {
          enabled: hasTeori,
          slotType: 'teori',
          lecturerField: 'teori',
          lecturerIdField: 'teoriUserId',
          roomIdField: 'teoriRoomId',
          roomPool: classroomPool,
        },
        {
          enabled: hasPraktik,
          slotType: 'praktik',
          lecturerField: 'praktik',
          lecturerIdField: 'praktikUserId',
          roomIdField: 'praktikRoomId',
          roomPool: labPool,
        },
      ];

      for (const clsKey of VALID_CLASS_KEYS) {
        const clsData = course.classes?.[clsKey] || {};

        for (const spec of slotSpecs) {
          if (!spec.enabled) continue;

          const existingLectCode = clsData[spec.lecturerField] || null;
          const existingLectId =
            clsData[spec.lecturerIdField] ||
            (existingLectCode ? lecturerByCode.get(existingLectCode)?.id : null) ||
            null;
          const existingRoomId = clsData[spec.roomIdField]
            ? Number(clsData[spec.roomIdField])
            : null;

          let nextLectCode = existingLectCode;
          let nextLectId = existingLectId;
          let lecturerAdded = false;

          if (!nextLectCode) {
            const chosenCode =
              pickLowestLoadCandidate(
                competentPool.length > 0 ? competentPool : candidatePool
              ) || currentKoordCode;
            const matchedLect = chosenCode ? lecturerByCode.get(chosenCode) : null;
            if (matchedLect) {
              nextLectCode = matchedLect.code;
              nextLectId = matchedLect.id;
              lecturerAdded = true;
            }
          }

          let nextRoomId = existingRoomId;
          let roomAdded = false;

          if (!nextRoomId) {
            const chosenRoom = pickLowestLoadRoom(spec.roomPool);
            if (chosenRoom) {
              nextRoomId = Number(chosenRoom.id);
              roomAdded = true;
            }
          }

          if (!lecturerAdded && !roomAdded) continue;

          await connection.query(
            `INSERT INTO distribusi_beban_slot
               (course_id, academic_year, semester, class_key, slot_type, lecturer_user_id, lecturer_code, room_id, updated_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               lecturer_user_id = VALUES(lecturer_user_id),
               lecturer_code = VALUES(lecturer_code),
               room_id = VALUES(room_id),
               updated_by = VALUES(updated_by)`,
            [
              course.id,
              academicYear,
              semester,
              clsKey,
              spec.slotType,
              nextLectId,
              nextLectCode,
              nextRoomId,
              req.user.id,
            ]
          );

          if (lecturerAdded && nextLectCode) {
            lecturerSlotLoad.set(
              nextLectCode,
              (lecturerSlotLoad.get(nextLectCode) || 0) + 1
            );
            updatedCount += 1;
          }
          if (roomAdded && nextRoomId) {
            roomSlotLoad.set(
              nextRoomId,
              (roomSlotLoad.get(nextRoomId) || 0) + 1
            );
            updatedCount += 1;
          }
        }
      }
    }

    await connection.commit();
    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message:
        updatedCount > 0
          ? `Rekomendasi sistem berdasarkan rekap kompetensi & data ruang Laboran berhasil diterapkan pada ${updatedCount} posisi/slot kosong!`
          : 'Seluruh koordinator, dosen pengampu, dan slot ruang pada tampilan ini sudah terisi.',
      updatedCount,
      ...payload,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('applyDistribusiRecommendation error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menerapkan rekomendasi sistem.',
    });
  } finally {
    if (connection) connection.release();
  }
};

const importDistribusiExcel = async (req, res) => {
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';
  const validItems = Array.isArray(req.body?.validItems)
    ? req.body.validItems
    : [];
  const allowOverwrite = Boolean(req.body?.allowOverwrite);

  if (validItems.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Tidak ada data distribusi beban yang valid untuk diimpor.',
    });
  }

  let connection;
  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);
    const snapshot = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    const courseById = new Map(snapshot.courses.map((c) => [c.id, c]));
    const courseByCode = new Map(
      snapshot.courses.map((c) => [String(c.code).toUpperCase(), c])
    );
    const lecturerByCode = new Map(snapshot.lecturers.map((l) => [l.code, l]));

    connection = await pool.getConnection();
    await connection.beginTransaction();

    let appliedSlots = 0;
    let skippedConflicts = 0;

    for (const item of validItems) {
      const course =
        courseById.get(Number(item.courseId)) ||
        courseByCode.get(String(item.code || '').trim().toUpperCase());
      if (!course) continue;

      const hasTeori = course.teoriKelas + course.teoriOnline > 0;
      const hasPraktik = course.praktikJam > 0;

      // Koordinator
      let nextKoordCode = null;
      if (item.koordinatorNew) {
        nextKoordCode = item.koordinatorNew;
      } else if (item.koordinatorConflict) {
        if (allowOverwrite) {
          nextKoordCode = item.koordinatorConflict.incoming;
        } else {
          skippedConflicts += 1;
        }
      }

      if (nextKoordCode) {
        const matchedLect = lecturerByCode.get(nextKoordCode);
        if (matchedLect) {
          await connection.query(
            `INSERT INTO distribusi_koordinator
               (course_id, academic_year, semester, lecturer_user_id, lecturer_code, updated_by)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               lecturer_user_id = VALUES(lecturer_user_id),
               lecturer_code = VALUES(lecturer_code),
               updated_by = VALUES(updated_by)`,
            [
              course.id,
              academicYear,
              semester,
              matchedLect.id,
              matchedLect.code,
              req.user.id,
            ]
          );
          appliedSlots += 1;
        }
      }

      // New + conflict slots
      const processSlot = async (classKey, slotType, lecturerCode) => {
        if (!VALID_CLASS_KEYS.includes(classKey)) return;
        if (slotType === 'teori' && !hasTeori) return;
        if (slotType === 'praktik' && !hasPraktik) return;

        const matchedLect = lecturerByCode.get(lecturerCode);
        if (!matchedLect) return;

        const existingRoomId =
          course.classes?.[classKey]?.[
            slotType === 'teori' ? 'teoriRoomId' : 'praktikRoomId'
          ] || null;

        await connection.query(
          `INSERT INTO distribusi_beban_slot
             (course_id, academic_year, semester, class_key, slot_type, lecturer_user_id, lecturer_code, room_id, updated_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             lecturer_user_id = VALUES(lecturer_user_id),
             lecturer_code = VALUES(lecturer_code),
             updated_by = VALUES(updated_by)`,
          [
            course.id,
            academicYear,
            semester,
            classKey,
            slotType,
            matchedLect.id,
            matchedLect.code,
            existingRoomId,
            req.user.id,
          ]
        );
        appliedSlots += 1;
      };

      for (const slot of item.newSlots || []) {
        await processSlot(slot.classKey, slot.slotType, slot.lecturerCode);
      }

      for (const slot of item.conflictSlots || []) {
        if (allowOverwrite) {
          await processSlot(slot.classKey, slot.slotType, slot.incoming);
        } else {
          skippedConflicts += 1;
        }
      }
    }

    await connection.commit();
    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      appliedSlots,
      skippedConflicts,
      ...payload,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // ignore
      }
    }
    console.error('importDistribusiExcel error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengimpor distribusi beban pengajar ke database.',
    });
  } finally {
    if (connection) connection.release();
  }
};

const VALID_KAJUR_DECISIONS = [
  'ditolak_kajur',
  'disetujui_catatan',
  'rekomendasi_pengembangan',
];

const saveKajurGapDecision = async (req, res) => {
  const courseId = Number.parseInt(req.body?.courseId, 10);
  const academicYear = String(req.body?.academicYear || '2026/2027').trim();
  const semester = VALID_SEMESTERS.includes(req.body?.semester)
    ? req.body.semester
    : 'Ganjil';
  const status = String(req.body?.status || '').trim();
  const alasanPenolakan = String(req.body?.alasanPenolakan || '').trim();
  const catatan = String(req.body?.catatan || '').trim();
  const jenisRekomendasi = String(req.body?.jenisRekomendasi || '').trim();
  const keteranganRekomendasi = String(req.body?.keteranganRekomendasi || '').trim();
  const assignedLecturers = Array.isArray(req.body?.assignedLecturers)
    ? req.body.assignedLecturers.map((c) => String(c).trim()).filter(Boolean)
    : [];

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID mata kuliah tidak valid.',
    });
  }

  if (!VALID_KAJUR_DECISIONS.includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Status keputusan Kajur tidak valid.',
    });
  }

  if (status === 'ditolak_kajur' && !alasanPenolakan) {
    return res.status(400).json({
      status: 'error',
      message: 'Alasan penolakan wajib diisi.',
    });
  }

  if (status === 'disetujui_catatan' && !catatan) {
    return res.status(400).json({
      status: 'error',
      message: 'Catatan persetujuan wajib diisi.',
    });
  }

  if (
    status === 'rekomendasi_pengembangan' &&
    (!jenisRekomendasi || !keteranganRekomendasi)
  ) {
    return res.status(400).json({
      status: 'error',
      message: 'Jenis dan keterangan rekomendasi pengembangan wajib diisi.',
    });
  }

  try {
    await ensureSekjurSchema();
    const jurusan = await resolveSekjurJurusan(req.user);

    const [courseRows] = await pool.query(
      'SELECT id, code, name FROM mata_kuliah WHERE id = ? AND jurusan = ? LIMIT 1',
      [courseId, jurusan]
    );
    if (!courseRows[0]) {
      return res.status(404).json({
        status: 'error',
        message: 'Mata kuliah tidak ditemukan untuk jurusan ini.',
      });
    }

    await pool.query(
      `INSERT INTO kajur_gap_keputusan
         (course_id, academic_year, semester, status, alasan_penolakan, catatan,
          jenis_rekomendasi, keterangan_rekomendasi, assigned_lecturers_json, decided_by, decided_by_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         alasan_penolakan = VALUES(alasan_penolakan),
         catatan = VALUES(catatan),
         jenis_rekomendasi = VALUES(jenis_rekomendasi),
         keterangan_rekomendasi = VALUES(keterangan_rekomendasi),
         assigned_lecturers_json = VALUES(assigned_lecturers_json),
         decided_by = VALUES(decided_by),
         decided_by_name = VALUES(decided_by_name)`,
      [
        courseId,
        academicYear,
        semester,
        status,
        status === 'ditolak_kajur' ? alasanPenolakan : null,
        status === 'disetujui_catatan' ? catatan : null,
        status === 'rekomendasi_pengembangan' ? jenisRekomendasi : null,
        status === 'rekomendasi_pengembangan' ? keteranganRekomendasi : null,
        JSON.stringify(assignedLecturers),
        req.user.id,
        req.user.name || 'Kepala Jurusan',
      ]
    );

    const payload = await fetchDistribusiBebanPayload(
      jurusan,
      academicYear,
      semester
    );

    return res.json({
      status: 'success',
      message: 'Keputusan Kajur berhasil disimpan ke database.',
      ...payload,
    });
  } catch (error) {
    console.error('saveKajurGapDecision error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menyimpan keputusan Kajur.',
    });
  }
};

module.exports = {
  resolveSekjurJurusan,
  fetchDistribusiBebanPayload,
  saveKajurGapDecision,
  getTuUsers,
  getTuCandidates,
  createTuUser,
  updateTuUserStatus,
  setActiveTuUser,
  getProdiKpsList,
  createProdiItem,
  updateProdiKps,
  importProdiItems,
  getDosenWaliData,
  assignDosenWali,
  removeDosenWali,
  importDosenWaliItems,
  getDistribusiBeban,
  saveDistribusiKoordinator,
  saveDistribusiSlot,
  saveDistribusiDraft,
  submitDistribusiToKajur,
  applyDistribusiRecommendation,
  importDistribusiExcel,
};
