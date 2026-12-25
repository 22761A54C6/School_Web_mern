import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { COLORS } from './src/theme';
import HomepageScreen from './src/screens/auth/HomepageScreen';
import {
  StudentLoginScreen,
  TeacherLoginScreen,
  AdminLoginScreen,
  SuperAdminLoginScreen,
} from './src/screens/auth/LoginScreen';
import AdminRegisterScreen from './src/screens/auth/AdminRegisterScreen';
import AdminPortal from './src/screens/admin/AdminPortal';
import StudentPortal from './src/screens/student/StudentPortal';
import TeacherPortal from './src/screens/teacher/TeacherPortal';
import SuperAdminPortal from './src/screens/superadmin/SuperAdminPortal';
import {
  getCurrentPathname,
  navigateToPath,
  parseAuthRoute,
  pathForAuthScreen,
} from './src/utils/webRouter';

const LOGIN_SCREEN_BY_ROLE = {
  Student: StudentLoginScreen,
  Teacher: TeacherLoginScreen,
  Admin: AdminLoginScreen,
  SuperAdmin: SuperAdminLoginScreen,
};

const RootNavigator = () => {
  const { currentRole, booting } = useAuth();
  const initialRoute = parseAuthRoute();
  const [authScreen, setAuthScreen] = useState(initialRoute.screen); // home | login | register
  const [loginRole, setLoginRole] = useState(initialRoute.role);
  const [preselectedSchoolId, setPreselectedSchoolId] = useState('');
  const prevRoleRef = useRef(null);

  const navigateAuth = useCallback((screen, role = 'Student', { replace = false, schoolId } = {}) => {
    setAuthScreen(screen);
    if (role) setLoginRole(role);
    if (schoolId !== undefined) setPreselectedSchoolId(schoolId);
    navigateToPath(pathForAuthScreen(screen, role), { replace });
  }, []);

  useEffect(() => {
    if (booting) return;
    if (currentRole) {
      prevRoleRef.current = currentRole;
      return;
    }

    if (prevRoleRef.current) {
      prevRoleRef.current = null;
      navigateAuth('home', 'Student', { replace: true });
      return;
    }

    const parsed = parseAuthRoute(getCurrentPathname());
    setAuthScreen(parsed.screen);
    setLoginRole(parsed.role);
    navigateToPath(parsed.canonicalPath, { replace: true });
  }, [booting, currentRole, navigateAuth]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || currentRole) return undefined;
    const onPopState = () => {
      const parsed = parseAuthRoute(window.location.pathname);
      setAuthScreen(parsed.screen);
      setLoginRole(parsed.role);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [currentRole]);

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg }}>
        <ActivityIndicator size="large" color={COLORS.sky} />
      </View>
    );
  }

  if (currentRole === 'SuperAdmin') return <SuperAdminPortal />;
  if (currentRole === 'Admin') return <AdminPortal />;
  if (currentRole === 'Student') return <StudentPortal />;
  if (currentRole === 'Teacher') return <TeacherPortal />;

  if (authScreen === 'login') {
    const ActiveLoginScreen = LOGIN_SCREEN_BY_ROLE[loginRole] || StudentLoginScreen;
    return (
      <ActiveLoginScreen
        initialSchoolId={preselectedSchoolId}
        onBackHome={() => navigateAuth('home', 'Student', { schoolId: '' })}
        onSwitchRole={(nextRole) => navigateAuth('login', nextRole)}
        onOpenRegister={() => navigateAuth('register', 'Admin', { schoolId: '' })}
      />
    );
  }

  if (authScreen === 'register') {
    return (
      <AdminRegisterScreen
        onBackHome={() => navigateAuth('home', 'Student', { schoolId: '' })}
        onOpenLogin={() => navigateAuth('login', 'Admin')}
      />
    );
  }

  return (
    <HomepageScreen
      onOpenLogin={(role, schoolId = '') => navigateAuth('login', role || 'Student', { schoolId })}
      onOpenRegister={() => navigateAuth('register', 'Admin', { schoolId: '' })}
    />
  );
};

export default function App() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const styleId = 'study-is-food-hidden-scrollbars';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      html, body, * {
        -ms-overflow-style: none !important;
        scrollbar-width: none !important;
      }
      *::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
