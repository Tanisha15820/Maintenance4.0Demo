import initialUsersData from '../../data/users.json';
import { loadFromStorage, saveToStorage } from '../../utils/storage';
import { readStoredRoles } from '../roles/roleService';

export const USERS_STORAGE_KEY = 'maint_portal_users_v1';

export const USER_DEPARTMENTS = [
  'Administration',
  'Maintenance',
  'Production',
  'Tool Room',
  'Quality & Process',
  'Electrical & Controls',
];

export const initialUsers = initialUsersData;

export const readStoredUsers = () => {
  const saved = loadFromStorage(USERS_STORAGE_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  saveToStorage(USERS_STORAGE_KEY, initialUsersData);
  return initialUsersData;
};

const sanitizeUser = (user, rolesList) => {
  if (!user) return null;
  const matchedRole = rolesList.find(
    (r) => Number(r.roleId) === Number(user.roleId)
  );
  const safeUser = { ...user };
  delete safeUser.password;
  return {
    ...safeUser,
    roleName: matchedRole?.roleName || user.roleName || '',
  };
};

// Fetch all employees from local JSON / localStorage with optional filters
export const getUsers = async (params = {}) => {
  const users = readStoredUsers();
  const roles = readStoredRoles();

  let result = users.map((u) => sanitizeUser(u, roles)).filter(Boolean);

  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    result = result.filter(
      (u) =>
        (u.employeeCode || '').toLowerCase().includes(q) ||
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phoneNumber || '').toLowerCase().includes(q)
    );
  }

  if (params.role && params.role !== 'All Roles') {
    result = result.filter((u) => u.roleName === params.role);
  }

  if (params.roleId) {
    result = result.filter((u) => Number(u.roleId) === Number(params.roleId));
  }

  if (params.status && params.status !== 'All Status') {
    result = result.filter((u) => u.status === params.status);
  }

  return result;
};

// Fetch single employee by userId
export const getUserById = async (id) => {
  const users = readStoredUsers();
  const roles = readStoredRoles();
  const found = users.find((u) => Number(u.userId) === Number(id));
  return found ? sanitizeUser(found, roles) : null;
};

// Fetch available roles
export const getUserRoles = async () => {
  const roles = readStoredRoles();
  return roles.map((r) => ({
    roleId: r.roleId,
    roleName: r.roleName,
    description: r.description ?? '',
  }));
};

// Create a new employee in localStorage
export const createUser = async (data) => {
  const users = readStoredUsers();
  const roles = readStoredRoles();

  const employeeCode = String(data?.employeeCode || '').trim();
  const fullName = String(data?.fullName || '').trim();

  if (!employeeCode) {
    const error = new Error('Employee code is required.');
    error.statusCode = 400;
    throw error;
  }

  if (!fullName) {
    const error = new Error('Full name is required.');
    error.statusCode = 400;
    throw error;
  }

  const duplicateCode = users.some(
    (u) =>
      String(u.employeeCode || '').toLowerCase() === employeeCode.toLowerCase()
  );
  if (duplicateCode) {
    const error = new Error('An employee with this Employee ID already exists.');
    error.statusCode = 409;
    throw error;
  }

  const matchedRole = roles.find(
    (r) => Number(r.roleId) === Number(data?.roleId)
  );
  if (!matchedRole) {
    const error = new Error('Selected role does not exist.');
    error.statusCode = 400;
    throw error;
  }

  const nextUserId =
    users.reduce((maxId, u) => Math.max(maxId, Number(u.userId) || 0), 0) + 1;

  const newUser = {
    userId: nextUserId,
    employeeCode,
    fullName,
    email: String(data?.email || '').trim(),
    phoneNumber: String(data?.phoneNumber || '').trim(),
    department: data?.department || USER_DEPARTMENTS[0],
    plant: data?.plant || 'Plant 1 - Manesar',
    roleId: Number(matchedRole.roleId),
    roleName: matchedRole.roleName,
    status: data?.status || 'Active',
    password: data?.password || 'password123',
    createdAt: new Date().toISOString(),
  };

  const updatedUsers = [newUser, ...users];
  saveToStorage(USERS_STORAGE_KEY, updatedUsers);

  return {
    success: true,
    message: 'Employee created successfully.',
    user: sanitizeUser(newUser, roles),
  };
};

// Update employee profile, role, status, and optional password
export const updateUser = async (id, data) => {
  const users = readStoredUsers();
  const roles = readStoredRoles();
  const index = users.findIndex((u) => Number(u.userId) === Number(id));

  if (index === -1) {
    const error = new Error('Employee not found.');
    error.statusCode = 404;
    throw error;
  }

  const existing = users[index];
  const nextRoleId =
    data?.roleId !== undefined ? Number(data.roleId) : Number(existing.roleId);
  const matchedRole = roles.find((r) => Number(r.roleId) === nextRoleId);

  if (!matchedRole) {
    const error = new Error('Selected role does not exist.');
    error.statusCode = 400;
    throw error;
  }

  const updatedUser = {
    ...existing,
    fullName:
      data?.fullName !== undefined
        ? String(data.fullName).trim()
        : existing.fullName,
    email:
      data?.email !== undefined ? String(data.email).trim() : existing.email,
    phoneNumber:
      data?.phoneNumber !== undefined
        ? String(data.phoneNumber).trim()
        : existing.phoneNumber,
    department:
      data?.department !== undefined ? data.department : existing.department,
    plant: data?.plant !== undefined ? data.plant : existing.plant,
    roleId: Number(matchedRole.roleId),
    roleName: matchedRole.roleName,
    status: data?.status !== undefined ? data.status : existing.status,
    password: data?.password ? data.password : existing.password,
  };

  const updatedUsers = [...users];
  updatedUsers[index] = updatedUser;
  saveToStorage(USERS_STORAGE_KEY, updatedUsers);

  return {
    success: true,
    message: 'Employee updated successfully.',
    user: sanitizeUser(updatedUser, roles),
  };
};

// Activate or deactivate employee account
export const updateUserStatus = async (id, status) => {
  return updateUser(id, { status });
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
