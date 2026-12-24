const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

const getAuthToken = () =>
  localStorage.getItem('token') || sessionStorage.getItem('token') || '';

/**
 * Shared authenticated JSON REST client for SIAP-PBM backend services.
 */
export const apiRequest = async (
  path,
  options = {},
  { roleLabel = 'pengguna' } = {}
) => {
  const token = getAuthToken();
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server. Pastikan server_pbm sedang berjalan.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('siap-pbm:unauthorized'));
    throw new Error(
      `Sesi login tidak valid atau kedaluwarsa. Silakan keluar dan masuk kembali sebagai ${roleLabel}.`
    );
  }

  if (response.status === 403) {
    throw new Error(`Anda tidak memiliki hak akses ${roleLabel} untuk fitur ini.`);
  }

  if (!response.ok || data.status !== 'success') {
    const err = new Error(data.message || 'Terjadi kesalahan pada server.');
    err.data = data;
    err.status = response.status;
    throw err;
  }

  return data;
};
