const TITLE_PREFIX_REGEX = /^(?:prof|dr\.?eng|dr|drs|dra|ir|h|hj|apt|ns)\.?\s+/i;

const DEGREE_TOKEN_REGEX = /^(?:s\.[a-z]{1,6}(?:\.[a-z]{1,6})?|m\.[a-z]{1,6}(?:\.[a-z]{1,6})?|a\.md(?:\.[a-z]{1,6})?|ph\.?d|mba|ipm|ipp|asean|eng|ciomp|ak|ca|cpa|cra|crmp|dipl\.?-?ing)\.?$/i;

/**
 * Mengambil 2 huruf inisial dari nama lengkap tanpa menghitung gelar akademik.
 * Contoh: "Dessy Oktani, S.T., M.T" -> "DO", "Anugerah Wibisana" -> "AW", "Admin" -> "AD".
 */
export function getUserInitials(rawName, fallback = 'SI') {
  if (!rawName || typeof rawName !== 'string') return fallback;

  let cleaned = rawName.split(',')[0].trim();
  while (TITLE_PREFIX_REGEX.test(cleaned)) {
    cleaned = cleaned.replace(TITLE_PREFIX_REGEX, '').trim();
  }

  const tokens = cleaned
    .split(/\s+/)
    .map((part) => part.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''))
    .filter((part) => part.length > 0 && !DEGREE_TOKEN_REGEX.test(part));

  if (tokens.length === 0) return fallback;
  if (tokens.length === 1) {
    return tokens[0].slice(0, 2).toUpperCase();
  }

  const first = tokens[0][0] || '';
  const last = tokens[tokens.length - 1][0] || '';
  return `${first}${last}`.toUpperCase();
}

/**
 * Mengambil nama lengkap pengguna dari objek user yang sedang login.
 */
export function getUserFullName(user, fallback = 'Pengguna') {
  const name = user?.name || user?.fullName || user?.nama || '';
  return typeof name === 'string' && name.trim() ? name.trim() : fallback;
}

/**
 * Menyusun keterangan jabatan pengguna secara dinamis dari role, prodi, dan jurusan.
 */
export function getUserJabatan(user, fallbackRole = '') {
  const role = (user?.role || fallbackRole || '').trim();
  const prodi = (user?.prodi || '').trim();
  const jurusan = (user?.jurusan || user?.unit || '').trim();

  if (!role) {
    return jurusan || prodi || 'Pengguna SIAP-PBM';
  }

  const lowerRole = role.toLowerCase();
  if (lowerRole === 'admin') {
    return 'Admin';
  }

  if (lowerRole.includes('program studi') || lowerRole === 'kps') {
    const scope = prodi || jurusan;
    return scope && !lowerRole.includes(scope.toLowerCase()) ? `${role} ${scope}` : role;
  }

  const scope = jurusan || prodi;
  if (scope && !lowerRole.includes(scope.toLowerCase())) {
    return `${role} ${scope}`;
  }

  return role;
}

/**
 * Menghasilkan subtitle standar header: "{Nama Lengkap} • {Jabatan}".
 */
export function getUserPageSubtitle(user, fallbackRole = '') {
  const fullName = getUserFullName(user);
  const jabatan = getUserJabatan(user, fallbackRole);
  return `${fullName} • ${jabatan}`;
}
