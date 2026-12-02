import apiClient from '../../services/api';

export const USER_DEPARTMENTS = [
  'Administration',
  'Maintenance',
  'Production',
  'Tool Room',
  'Quality & Process',
  'Electrical & Controls',
];

// Empty fallback array preserved for import compatibility (no mock employee records)
export const initialUsers = [];

// GET /api/users -> fetch all employees from SankoDB
export const getUsers = async (params = {}) => {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (params.role && params.role !== 'All Roles') {
    searchParams.set('role', params.role);
  }
  if (params.roleId) {
    searchParams.set('roleId', String(params.roleId));
  }
  if (params.status && params.status !== 'All Status') {
    searchParams.set('status', params.status);
  }

  const queryString = searchParams.toString();
  const endpoint = queryString ? `/api/users?${queryString}` : '/api/users';

  const response = await apiClient.get(endpoint);
  return Array.isArray(response?.users) ? response.users : [];
};

// GET /api/users/:id -> fetch single employee by database userId
export const getUserById = async (id) => {
  const response = await apiClient.get(`/api/users/${id}`);
  return response?.user || null;
};

// GET /api/users/roles -> fetch available roles from dbo.roles
export const getUserRoles = async () => {
  const response = await apiClient.get('/api/users/roles');
  return Array.isArray(response?.roles) ? response.roles : [];
};

// POST /api/users -> create a new employee
export const createUser = async (data) => {
  return apiClient.post('/api/users', data);
};

// PUT /api/users/:id -> update employee profile, role, status, and optional password
export const updateUser = async (id, data) => {
  return apiClient.put(`/api/users/${id}`, data);
};

// PATCH /api/users/:id/status -> activate or deactivate employee account
export const updateUserStatus = async (id, status) => {
  return apiClient.request(`/api/users/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
};

export const userService = {
  getUsers,
  getUserById,
  getUserRoles,
  createUser,
  updateUser,
  updateUserStatus,
};

export default userService;
