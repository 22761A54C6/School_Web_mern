import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { COLORS } from './src/theme';
import HomepageScreen from './src/screens/auth/HomepageScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import AdminRegisterScreen from './src/screens/auth/AdminRegisterScreen';
import AdminPortal from './src/screens/admin/AdminPortal';
import StudentPortal from './src/screens/student/StudentPortal';
import TeacherPortal from './src/screens/teacher/TeacherPortal';
import SuperAdminPortal from './src/screens/superadmin/SuperAdminPortal';

const RootNavigator = () => {
  const { currentRole, booting } = useAuth();
  const [authScreen, setAuthScreen] = useState('home'); // home | login | register
  const [loginRole, setLoginRole] = useState('Student');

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
    return (
      <LoginScreen
        initialRole={loginRole}
        onBackHome={() => setAuthScreen('home')}
        onOpenRegister={() => setAuthScreen('register')}
      />
    );
  }

  if (authScreen === 'register') {
    return (
      <AdminRegisterScreen
        onBackHome={() => setAuthScreen('home')}
        onOpenLogin={() => {
          setLoginRole('Admin');
          setAuthScreen('login');
        }}
      />
    );
  }

  return (
    <HomepageScreen
      onOpenLogin={(role) => {
        setLoginRole(role || 'Student');
        setAuthScreen('login');
      }}
      onOpenRegister={() => setAuthScreen('register')}
    />
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
