import apiClient from '../../services/api';

// Normalize backend role payload while providing convenient display aliases
const normalizeRole = (role) => {
  if (!role) return null;

  const roleId = role.roleId ?? role.id;
  const roleName = role.roleName ?? role.name ?? '';

  return {
    ...role,
    roleId,
    id: roleId,
    roleName,
    name: roleName,
    description: role.description ?? '',
    isDefault: Boolean(role.isDefault),
    isProtected: Boolean(role.isProtected),
    userCount: Number.isFinite(Number(role.userCount)) ? Number(role.userCount) : 0,
    permissions: Array.isArray(role.permissions) ? role.permissions : [],
  };
};

// Normalize grouped permission catalog from GET /api/roles/permissions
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

// GET /api/roles -> list all roles with permissions and assigned user counts
export const getRoles = async () => {
  const response = await apiClient.get('/api/roles');
  const rawRoles = Array.isArray(response?.roles) ? response.roles : [];
  return rawRoles.map(normalizeRole).filter(Boolean);
};

// GET /api/roles/permissions -> fetch permission catalog grouped by module
export const getPermissionCatalog = async () => {
  const response = await apiClient.get('/api/roles/permissions');
  const modules = normalizePermissionModules(response?.modules);
  const totalPermissions = Number.isFinite(Number(response?.totalPermissions))
    ? Number(response.totalPermissions)
    : modules.reduce((sum, mod) => sum + mod.permissions.length, 0);

  return {
    totalPermissions,
    modules,
  };
};

// GET /api/roles/:id -> fetch single role details with actual permissions
export const getRoleById = async (roleId) => {
  const response = await apiClient.get(`/api/roles/${roleId}`);
  return normalizeRole(response?.role);
};

// POST /api/roles -> create a custom role
export const createRole = async ({ roleName, description, permissions }) => {
  const response = await apiClient.post('/api/roles', {
    roleName,
    description,
    permissions,
  });

  return {
    ...response,
    role: normalizeRole(response?.role),
  };
};

// PUT /api/roles/:id -> update role description, permissions, and (for custom roles) name
export const updateRole = async (roleId, payload) => {
  const response = await apiClient.put(`/api/roles/${roleId}`, payload);

  return {
    ...response,
    role: normalizeRole(response?.role),
  };
};

// DELETE /api/roles/:id -> delete an eligible custom role
export const deleteRole = async (roleId) => {
  return apiClient.delete(`/api/roles/${roleId}`);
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
