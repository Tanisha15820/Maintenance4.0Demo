import initialRolesData from '../../data/roles.json';
import permissionCatalogData from '../../data/permissions.json';
import usersSeedData from '../../data/users.json';
import { loadFromStorage, saveToStorage } from '../../utils/storage';

export const ROLES_STORAGE_KEY = 'maint_portal_roles_v1';
const USERS_STORAGE_KEY = 'maint_portal_users_v1';

// Normalize role payload while providing convenient display aliases
const normalizeRole = (role, userCountOverride = null) => {
  if (!role) return null;

  const roleId = role.roleId ?? role.id;
  const roleName = role.roleName ?? role.name ?? '';
  const computedUserCount =
    userCountOverride !== null
      ? userCountOverride
      : Number.isFinite(Number(role.userCount))
        ? Number(role.userCount)
        : 0;

  return {
    ...role,
    roleId,
    id: roleId,
    roleName,
    name: roleName,
    description: role.description ?? '',
    isDefault: Boolean(role.isDefault),
    isProtected: Boolean(role.isProtected),
    userCount: computedUserCount,
    permissions: Array.isArray(role.permissions) ? role.permissions : [],
  };
};

// Normalize grouped permission catalog
const normalizePermissionModules = (modules) => {
  if (!Array.isArray(modules)) return [];

  return modules.map((mod) => ({
    id: mod.id,
    name: mod.name,
    permissions: Array.isArray(mod.permissions)
      ? mod.permissions.map((perm) => ({
          key: perm.key,
          label: perm.label,
          displayOrder: perm.displayOrder,
        }))
      : [],
  }));
};

export const readStoredRoles = () => {
  const saved = loadFromStorage(ROLES_STORAGE_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  saveToStorage(ROLES_STORAGE_KEY, initialRolesData);
  return initialRolesData;
};

const readStoredUsersForCounts = () => {
  const saved = loadFromStorage(USERS_STORAGE_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  return usersSeedData;
};

const getUserCountsByRoleId = () => {
  const users = readStoredUsersForCounts();
  return users.reduce((acc, user) => {
    const rId = Number(user.roleId);
    if (Number.isFinite(rId)) {
      acc[rId] = (acc[rId] || 0) + 1;
    }
    return acc;
  }, {});
};

// List all roles with permissions and assigned user counts
export const getRoles = async () => {
  const roles = readStoredRoles();
  const counts = getUserCountsByRoleId();
  return roles
    .map((role) => normalizeRole(role, counts[Number(role.roleId)] || 0))
    .filter(Boolean);
};

// Fetch permission catalog grouped by module
export const getPermissionCatalog = async () => {
  const modules = normalizePermissionModules(permissionCatalogData?.modules);
  const totalPermissions = Number.isFinite(
    Number(permissionCatalogData?.totalPermissions)
  )
    ? Number(permissionCatalogData.totalPermissions)
    : modules.reduce((sum, mod) => sum + mod.permissions.length, 0);

  return {
    totalPermissions,
    modules,
  };
};

// Fetch single role details with permissions
export const getRoleById = async (roleId) => {
  const roles = readStoredRoles();
  const counts = getUserCountsByRoleId();
  const found = roles.find((r) => Number(r.roleId) === Number(roleId));

  if (!found) {
    const error = new Error('Role not found.');
    error.statusCode = 404;
    throw error;
  }

  return normalizeRole(found, counts[Number(found.roleId)] || 0);
};

// Create a custom role
export const createRole = async ({ roleName, description, permissions }) => {
  const trimmedName = String(roleName || '').trim();
  const trimmedDescription = String(description || '').trim();

  if (!trimmedName) {
    const error = new Error('Role name is required.');
    error.statusCode = 400;
    throw error;
  }

  const roles = readStoredRoles();
  const duplicate = roles.some(
    (r) => String(r.roleName || '').toLowerCase() === trimmedName.toLowerCase()
  );
  if (duplicate) {
    const error = new Error('A role with this name already exists.');
    error.statusCode = 409;
    throw error;
  }

  const nextId =
    roles.reduce((maxId, r) => Math.max(maxId, Number(r.roleId) || 0), 0) + 1;

  const newRole = {
    roleId: nextId,
    roleName: trimmedName,
    description: trimmedDescription,
    isDefault: false,
    isProtected: false,
    permissions: Array.isArray(permissions) ? Array.from(new Set(permissions)) : [],
  };

  const updatedRoles = [...roles, newRole];
  saveToStorage(ROLES_STORAGE_KEY, updatedRoles);

  return {
    success: true,
    message: `Role "${trimmedName}" created successfully.`,
    role: normalizeRole(newRole, 0),
  };
};

// Update role description, permissions, and (for custom roles) name
export const updateRole = async (roleId, payload) => {
  const roles = readStoredRoles();
  const index = roles.findIndex((r) => Number(r.roleId) === Number(roleId));

  if (index === -1) {
    const error = new Error('Role not found.');
    error.statusCode = 404;
    throw error;
  }

  const existing = roles[index];
  const nextName =
    existing.isProtected || existing.isDefault
      ? existing.roleName
      : String(payload?.roleName ?? existing.roleName).trim();

  if (!nextName) {
    const error = new Error('Role name is required.');
    error.statusCode = 400;
    throw error;
  }

  const duplicate = roles.some(
    (r) =>
      Number(r.roleId) !== Number(roleId) &&
      String(r.roleName || '').toLowerCase() === nextName.toLowerCase()
  );
  if (duplicate) {
    const error = new Error('A role with this name already exists.');
    error.statusCode = 409;
    throw error;
  }

  const updatedRole = {
    ...existing,
    roleName: nextName,
    description:
      payload?.description !== undefined
        ? String(payload.description).trim()
        : existing.description,
    permissions: Array.isArray(payload?.permissions)
      ? Array.from(new Set(payload.permissions))
      : existing.permissions,
  };

  const updatedRoles = [...roles];
  updatedRoles[index] = updatedRole;
  saveToStorage(ROLES_STORAGE_KEY, updatedRoles);

  const counts = getUserCountsByRoleId();
  return {
    success: true,
    message: `Role "${updatedRole.roleName}" updated successfully.`,
    role: normalizeRole(updatedRole, counts[Number(updatedRole.roleId)] || 0),
  };
};

// Delete an eligible custom role
export const deleteRole = async (roleId) => {
  const roles = readStoredRoles();
  const target = roles.find((r) => Number(r.roleId) === Number(roleId));

  if (!target) {
    const error = new Error('Role not found.');
    error.statusCode = 404;
    throw error;
  }

  if (target.isProtected || target.isDefault) {
    const error = new Error('Default and protected system roles cannot be deleted.');
    error.statusCode = 400;
    throw error;
  }

  const counts = getUserCountsByRoleId();
  if ((counts[Number(roleId)] || 0) > 0) {
    const error = new Error(
      'Cannot delete a role that still has assigned employees.'
    );
    error.statusCode = 400;
    throw error;
  }

  const updatedRoles = roles.filter((r) => Number(r.roleId) !== Number(roleId));
  saveToStorage(ROLES_STORAGE_KEY, updatedRoles);

  return {
    success: true,
    message: `Role "${target.roleName}" deleted successfully.`,
  };
};

export const roleService = {
  getRoles,
  getPermissionCatalog,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};

export default roleService;
