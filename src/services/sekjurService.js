import { apiRequest } from './apiClient';

const SEKJUR_OPTS = { roleLabel: 'Sekjur' };

export const fetchSekjurTuUsers = async () => {
  const data = await apiRequest('/api/sekjur/tu-users', {}, SEKJUR_OPTS);
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    tuUsers: data.tuUsers || [],
    activeTu: data.activeTu || null,
  };
};

export const fetchSekjurTuCandidates = async () => {
  const data = await apiRequest('/api/sekjur/tu-candidates', {}, SEKJUR_OPTS);
  return {
    jurusan: data.jurusan || 'Teknik Informatika',
    candidates: data.candidates || [],
  };
};

export const createSekjurTuUser = async (payload) => {
  const data = await apiRequest(
    '/api/sekjur/tu-users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Tenaga Administrasi berhasil ditambahkan.',
    jurusan: data.jurusan || 'Teknik Informatika',
    user: data.user || null,
    tuUsers: data.tuUsers || [],
  };
};

export const toggleSekjurTuStatus = async (userId, status) => {
  const data = await apiRequest(
    `/api/sekjur/tu-users/${userId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'Status TU berhasil diperbarui.',
    jurusan: data.jurusan || 'Teknik Informatika',
    user: data.user || null,
    tuUsers: data.tuUsers || [],
  };
};

export const updateActiveSekjurTu = async (userId) => {
  const data = await apiRequest(
    '/api/sekjur/tu-users/active',
    {
      method: 'PUT',
      body: JSON.stringify({ userId }),
    },
    SEKJUR_OPTS
  );
  return {
    message: data.message || 'TU aktif jurusan berhasil diperbarui.',
    jurusan: data.jurusan || 'Teknik Informatika',
    tuUsers: data.tuUsers || [],
    activeTu: data.activeTu || null,
  };
};
