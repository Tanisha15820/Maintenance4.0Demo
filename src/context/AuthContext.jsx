import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authService,
  clearToken,
  getMe,
  hasStoredSession,
} from '../features/auth/authService';

const AuthContext = createContext(null);

// Build 1-2 character avatar initials from the employee's full name or code
const getInitials = (fullName, employeeCode) => {
  const cleanName = fullName?.trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }

  const cleanCode = employeeCode?.trim();
  if (cleanCode) {
    return cleanCode.slice(0, 2).toUpperCase();
  }

  return 'U';
};

// Normalize user fields and attach UI display aliases used across pages
const normalizeUser = (userRecord, roleRecord) => {
  if (!userRecord) return null;

  const roleName = roleRecord?.roleName || userRecord.roleName || '';
  const fullName = userRecord.fullName || '';

  return {
    ...userRecord,
    name: fullName || userRecord.employeeCode || '',
    initials: getInitials(fullName, userRecord.employeeCode),
    role: roleName,
    plant: userRecord.plant || userRecord.department || '',
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(() => hasStoredSession());

  const resetAuthState = useCallback(() => {
    setUser(null);
    setRole(null);
    setPermissions([]);
    setIsAuthenticated(false);
  }, []);

  const applyAuthPayload = useCallback((payload) => {
    const nextRole = payload?.role || null;
    const nextUser = normalizeUser(payload?.user, nextRole);
    const nextPermissions = Array.isArray(payload?.permissions)
      ? payload.permissions
      : [];

    setUser(nextUser);
    setRole(nextRole);
    setPermissions(nextPermissions);
    setIsAuthenticated(Boolean(nextUser));
  }, []);

  // Restore session from localStorage on initial application load
  useEffect(() => {
    if (!hasStoredSession()) {
      return undefined;
    }

    let isMounted = true;

    const restoreSession = async () => {
      try {
        const response = await getMe();
        if (isMounted) {
          applyAuthPayload(response);
        }
      } catch {
        clearToken();
        if (isMounted) {
          resetAuthState();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [applyAuthPayload, resetAuthState]);

  const login = async (
    identifierOrCredentials,
    passwordArg,
    rememberMeArg = true,
    optionsArg = {}
  ) => {
    const isObjectArg =
      identifierOrCredentials !== null &&
      typeof identifierOrCredentials === 'object';

    const identifier = isObjectArg
      ? identifierOrCredentials.email ??
        identifierOrCredentials.employeeCode ??
        identifierOrCredentials.userId
      : identifierOrCredentials;
    const password = isObjectArg ? identifierOrCredentials.password : passwordArg;
    const rememberMe = isObjectArg
      ? Boolean(identifierOrCredentials.rememberMe ?? true)
      : Boolean(rememberMeArg);
    const options = isObjectArg
      ? { ...identifierOrCredentials, ...optionsArg }
      : optionsArg;

    const response = await authService.login(identifier, password, rememberMe, options);
    applyAuthPayload(response);
    return response;
  };

  const switchRole = useCallback(
    async (roleIdentifier) => {
      const response = await authService.switchRole(roleIdentifier);
      applyAuthPayload(response);
      return response;
    },
    [applyAuthPayload]
  );

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      resetAuthState();
    }
  };

  const hasPermission = useCallback(
    (permissionKey) => {
      if (!permissionKey) return true;
      return permissions.includes(permissionKey);
    },
    [permissions]
  );

  const activeRole = role?.roleName || user?.roleName || null;

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        role,
        activeRole,
        permissions,
        hasPermission,
        login,
        switchRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
