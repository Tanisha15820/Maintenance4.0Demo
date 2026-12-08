import {
  AUTH_TOKEN_KEY,
  getToken,
  saveToken,
  clearToken,
  loadFromStorage,
  saveToStorage,
  removeFromStorage,
} from '../../utils/storage';
import { readStoredUsers } from '../users/userService';
import { readStoredRoles } from '../roles/roleService';

export const defaultUser = {
  userId: 1,
  employeeCode: 'SG-EMP-001',
  fullName: 'Rajesh Kumar',
  email: 'rajesh.kumar@motherson.com',
  department: 'Maintenance',
  plant: 'Plant-1 • Maintenance 4.0',
  roleId: 1,
  roleName: 'Admin',
  status: 'Active',
};

export { AUTH_TOKEN_KEY, getToken, saveToken, clearToken };

const AUTH_SESSION_KEY = 'maint_auth_session_v1';
const LOCAL_SESSION_TOKEN = 'maint_local_session_active';

const toTitleCase = (value) =>
  String(value || '')
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');

const deriveUserFromInput = (identifier, defaultRoleId = 1) => {
  const trimmed = String(identifier || '').trim();

  if (!trimmed) {
    return {
      ...defaultUser,
      roleId: defaultRoleId,
    };
  }

  // Check if input matches an existing employee record (by code or email)
  const users = readStoredUsers();
  const matched = users.find(
    (u) =>
      String(u.employeeCode || '').trim().toLowerCase() === trimmed.toLowerCase() ||
      String(u.email || '').trim().toLowerCase() === trimmed.toLowerCase()
  );

  if (matched) {
    const { password: _ignored, ...safeMatched } = matched;
    void _ignored;
    return {
      ...safeMatched,
      plant: safeMatched.plant || 'Plant-1 • Maintenance 4.0',
      roleId: Number(safeMatched.roleId) || defaultRoleId,
    };
  }

  if (trimmed.includes('@')) {
    const [localPart] = trimmed.split('@');
    const derivedName = toTitleCase(localPart) || defaultUser.fullName;
    return {
      userId: Date.now(),
      employeeCode: 'SG-EMP-DEMO',
      fullName: derivedName,
      email: trimmed,
      department: 'Maintenance',
      plant: 'Plant-1 • Maintenance 4.0',
      roleId: defaultRoleId,
      status: 'Active',
    };
  }

  const derivedName = toTitleCase(trimmed) || defaultUser.fullName;
  const emailSlug = derivedName.toLowerCase().replace(/\s+/g, '.');

  return {
    userId: Date.now(),
    employeeCode: trimmed.toUpperCase().startsWith('SG-') ? trimmed.toUpperCase() : 'SG-EMP-DEMO',
    fullName: derivedName,
    email: `${emailSlug}@motherson.com`,
    department: 'Maintenance',
    plant: 'Plant-1 • Maintenance 4.0',
    roleId: defaultRoleId,
    status: 'Active',
  };
};

const resolveRole = (roleIdentifier) => {
  const roles = readStoredRoles();
  if (!roles.length) return null;

  if (typeof roleIdentifier === 'number' || /^\d+$/.test(String(roleIdentifier || ''))) {
    const byId = roles.find((r) => Number(r.roleId) === Number(roleIdentifier));
    if (byId) return byId;
  }

  if (typeof roleIdentifier === 'string' && roleIdentifier.trim()) {
    const normalized = roleIdentifier.trim().toLowerCase();
    const byName = roles.find(
      (r) => String(r.roleName || '').trim().toLowerCase() === normalized
    );
    if (byName) return byName;
  }

  return roles[0];
};

const buildAuthPayload = (userRecord, roleOverride = null) => {
  const matchedRole =
    roleOverride || resolveRole(userRecord?.roleId || userRecord?.roleName || 1);

  const permissions = Array.isArray(matchedRole?.permissions)
    ? matchedRole.permissions
    : [];

  return {
    success: true,
    user: {
      ...userRecord,
      roleId: matchedRole?.roleId ?? userRecord?.roleId ?? 1,
      roleName: matchedRole?.roleName || userRecord?.roleName || 'Admin',
    },
    role: matchedRole,
    permissions,
  };
};

export const hasStoredSession = () => {
  const session = loadFromStorage(AUTH_SESSION_KEY, null);
  return Boolean(session?.user || getToken());
};

// Flexible local login: accepts any non-empty email/username and password, or quick demo login
export const login = async (
  identifier,
  password,
  rememberMe = true,
  options = {}
) => {
  const isQuickDemo = Boolean(options?.isQuickDemo);
  const trimmedIdentifier = String(identifier || '').trim();

  if (!isQuickDemo && (!trimmedIdentifier || !String(password || '').trim())) {
    const error = new Error('Please enter an email/username and password.');
    error.statusCode = 400;
    throw error;
  }

  const targetRoleId = options?.roleId ?? 1;
  const userRecord = deriveUserFromInput(
    isQuickDemo ? '' : trimmedIdentifier,
    targetRoleId
  );
  const matchedRole = resolveRole(userRecord.roleId);
  const payload = buildAuthPayload(userRecord, matchedRole);

  saveToStorage(AUTH_SESSION_KEY, {
    user: payload.user,
    roleId: payload.role?.roleId ?? 1,
  });
  saveToken(LOCAL_SESSION_TOKEN, Boolean(rememberMe));

  return {
    ...payload,
    message: 'Login successful.',
    token: LOCAL_SESSION_TOKEN,
  };
};

// Restore local session from localStorage
export const getMe = async () => {
  const session = loadFromStorage(AUTH_SESSION_KEY, null);
  const token = getToken();

  if (!session?.user && !token) {
    const error = new Error('Authentication session is missing.');
    error.statusCode = 401;
    throw error;
  }

  const baseUser = session?.user || defaultUser;
  const roleId = session?.roleId ?? baseUser.roleId ?? 1;
  const matchedRole = resolveRole(roleId);

  return buildAuthPayload(baseUser, matchedRole);
};

// Switch active role view and persist in localStorage
export const switchRole = async (roleIdentifier) => {
  const session = loadFromStorage(AUTH_SESSION_KEY, null);
  const baseUser = session?.user || defaultUser;
  const matchedRole = resolveRole(roleIdentifier);

  if (!matchedRole) {
    const error = new Error('Selected role was not found.');
    error.statusCode = 404;
    throw error;
  }

  const payload = buildAuthPayload(baseUser, matchedRole);
  saveToStorage(AUTH_SESSION_KEY, {
    user: payload.user,
    roleId: matchedRole.roleId,
  });

  return payload;
};

// Clear local session from storage
export const logout = async () => {
  removeFromStorage(AUTH_SESSION_KEY);
  clearToken();
  return {
    success: true,
    message: 'Logged out successfully.',
  };
};

const getSession = () => ({
  isAuthenticated: hasStoredSession(),
  user: loadFromStorage(AUTH_SESSION_KEY, null)?.user || null,
});

export const authService = {
  login,
  getMe,
  switchRole,
  logout,
  getToken,
  saveToken,
  clearToken,
  hasStoredSession,
  getSession,
};

export default authService;
