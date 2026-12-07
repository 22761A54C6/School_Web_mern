import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import kidsTheme from './theme/kidsTheme';
import Homepage from './pages/Homepage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import LoginPage from './pages/LoginPage';
import AdminRegisterPage from './pages/admin/AdminRegisterPage';
import ChooseUser from './pages/ChooseUser';

const App = () => {
  const { currentRole } = useSelector(state => state.user);

  return (
    <ThemeProvider theme={kidsTheme}>
      <CssBaseline />
      <Router>
        {currentRole === null &&
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<LoginPage defaultRole="Student" />} />
            <Route path="/choose" element={<LoginPage defaultRole="Student" />} />
            <Route path="/chooseasguest" element={<ChooseUser visitor="guest" />} />

            <Route path="/Adminlogin" element={<LoginPage defaultRole="Admin" />} />
            <Route path="/Studentlogin" element={<LoginPage defaultRole="Student" />} />
            <Route path="/Teacherlogin" element={<LoginPage defaultRole="Teacher" />} />

            <Route path="/Adminregister" element={<AdminRegisterPage />} />

            <Route path='*' element={<Navigate to="/" />} />
          </Routes>}

        {currentRole === "Admin" && <AdminDashboard />}
        {currentRole === "Student" && <StudentDashboard />}
        {currentRole === "Teacher" && <TeacherDashboard />}
      </Router>
    </ThemeProvider>
  );
};

export default App;
