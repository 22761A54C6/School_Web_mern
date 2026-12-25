import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

const AUTH_LOGIN_ROUTES = {
  '/login': 'Student',
  '/signin': 'Student',
  '/login/student': 'Student',
  '/student-login': 'Student',
  '/login/teacher': 'Teacher',
  '/teacher-login': 'Teacher',
  '/login/admin': 'Admin',
  '/admin-login': 'Admin',
  '/login/superadmin': 'SuperAdmin',
  '/superadmin-login': 'SuperAdmin',
};

const ROLE_LOGIN_PATHS = {
  Student: '/login/student',
  Teacher: '/login/teacher',
  Admin: '/login/admin',
  SuperAdmin: '/login/superadmin',
};

const ROLE_BASE_PATHS = {
  Admin: '/admin',
  Student: '/student',
  Teacher: '/teacher',
  SuperAdmin: '/superadmin',
};

export const normalizePathname = (rawPath = '/') => {
  const cleaned = String(rawPath || '/').split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
};

export const getCurrentPathname = () => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return '/';
  return normalizePathname(window.location.pathname);
};

export const navigateToPath = (path, { replace = false } = {}) => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const target = normalizePathname(path);
  const current = getCurrentPathname();
  if (current === target) return;
  const fn = replace ? window.history.replaceState : window.history.pushState;
  fn.call(window.history, null, '', target);
};

export const parseAuthRoute = (pathname = getCurrentPathname()) => {
  const norm = normalizePathname(pathname);
  if (norm === '/signup' || norm === '/register') {
    return { screen: 'register', role: 'Admin', canonicalPath: '/signup' };
  }
  if (AUTH_LOGIN_ROUTES[norm]) {
    const role = AUTH_LOGIN_ROUTES[norm];
    const canonicalPath = norm === '/login' || norm === '/signin' ? '/login' : ROLE_LOGIN_PATHS[role];
    return { screen: 'login', role, canonicalPath };
  }
  return { screen: 'home', role: 'Student', canonicalPath: '/' };
};

export const pathForAuthScreen = (screen, role = 'Student') => {
  if (screen === 'register') return '/signup';
  if (screen === 'login') return ROLE_LOGIN_PATHS[role] || '/login/student';
  return '/';
};

export const parsePortalTab = (role, tabs, defaultTab, pathname = getCurrentPathname()) => {
  const basePath = ROLE_BASE_PATHS[role];
  if (!basePath) return defaultTab;
  const norm = normalizePathname(pathname);
  if (!norm.startsWith(basePath)) return defaultTab;
  const sub = norm.slice(basePath.length).replace(/^\/+/, '');
  if (!sub) return defaultTab;
  const matched = tabs.find((t) => t.key.toLowerCase() === sub);
  return matched ? matched.key : defaultTab;
};

export const pathForPortalTab = (role, tabKey, defaultTab) => {
  const basePath = ROLE_BASE_PATHS[role] || '/';
  if (!tabKey || tabKey === defaultTab) return basePath;
  return `${basePath}/${tabKey}`;
};

export const useUrlTab = (role, tabs, defaultTab) => {
  const [activeTab, setActiveTabState] = useState(() =>
    parsePortalTab(role, tabs, defaultTab)
  );

  useEffect(() => {
    const initialPath = getCurrentPathname();
    const resolvedTab = parsePortalTab(role, tabs, defaultTab, initialPath);
    setActiveTabState(resolvedTab);
    navigateToPath(pathForPortalTab(role, resolvedTab, defaultTab), { replace: true });
  }, [role, tabs, defaultTab]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onPopState = () => {
      const nextTab = parsePortalTab(role, tabs, defaultTab, window.location.pathname);
      setActiveTabState(nextTab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [role, tabs, defaultTab]);

  const setActiveTab = useCallback(
    (nextTab) => {
      setActiveTabState(nextTab);
      navigateToPath(pathForPortalTab(role, nextTab, defaultTab));
    },
    [role, defaultTab]
  );

  return [activeTab, setActiveTab];
};
