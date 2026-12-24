const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

/**
 * Authenticates a user against the server_pbm REST API and returns the JWT token and user data.
 */
export const loginApi = async (role, nip, password) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role, nip, password }),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan server_pbm sedang berjalan.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.status !== 'success') {
    throw new Error(data.message || 'NIK/NIP atau kata sandi salah');
  }

  return data;
};

/**
 * Fetches the authenticated user's profile using a Bearer JWT token.
 */
export const getMeApi = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.status !== 'success') {
    const err = new Error(data.message || 'Sesi tidak valid');
    err.status = response.status;
    throw err;
  }

  return data;
};
