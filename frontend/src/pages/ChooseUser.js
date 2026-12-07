import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress, Backdrop } from '@mui/material';
import { AdminPanelSettingsRounded, SchoolRounded, AutoStoriesRounded } from '@mui/icons-material';
import styled from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../redux/userRelated/userHandle';
import Popup from '../components/Popup';

const ChooseUser = ({ visitor }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const password = "zxc";

  const { status, currentUser, currentRole } = useSelector((state) => state.user);

  const [loader, setLoader] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [message, setMessage] = useState("");

  const navigateHandler = (user) => {
    if (user === "Admin") {
      if (visitor === "guest") {
        const fields = { email: "yogendra@12", password };
        setLoader(true);
        dispatch(loginUser(fields, user));
      } else {
        navigate('/Adminlogin');
      }
    } else if (user === "Student") {
      if (visitor === "guest") {
        const fields = { rollNum: "1", studentName: "Dipesh Awasthi", password };
        setLoader(true);
        dispatch(loginUser(fields, user));
      } else {
        navigate('/Studentlogin');
      }
    } else if (user === "Teacher") {
      if (visitor === "guest") {
        const fields = { email: "tony@12", password };
        setLoader(true);
        dispatch(loginUser(fields, user));
      } else {
        navigate('/Teacherlogin');
      }
    }
  };

  useEffect(() => {
    if (status === 'success' || currentUser !== null) {
      if (currentRole === 'Admin') {
        navigate('/Admin/dashboard');
      } else if (currentRole === 'Student') {
        navigate('/Student/dashboard');
      } else if (currentRole === 'Teacher') {
        navigate('/Teacher/dashboard');
      }
    } else if (status === 'error') {
      setLoader(false);
      setMessage("Network Error");
      setShowPopup(true);
    }
  }, [status, currentRole, navigate, currentUser]);

  return (
    <PageWrapper>
      <HeroSection>
        <HeroTitle>Choose Your Role</HeroTitle>
        <HeroSubtitle>Pick a role to explore BrightSprout Academy.</HeroSubtitle>
      </HeroSection>
      <CardsRow>
        <RoleCard accent="#0EA5E9" onClick={() => navigateHandler("Student")}>
          <IconCircle bg="#0EA5E9"><SchoolRounded fontSize="inherit" /></IconCircle>
          <RoleTitle>Student</RoleTitle>
          <RoleDesc>Access your subjects, attendance, marks, and notices.</RoleDesc>
        </RoleCard>
        <RoleCard accent="#10B981" onClick={() => navigateHandler("Teacher")}>
          <IconCircle bg="#10B981"><AutoStoriesRounded fontSize="inherit" /></IconCircle>
          <RoleTitle>Teacher</RoleTitle>
          <RoleDesc>Manage class attendance, marks, and track student progress.</RoleDesc>
        </RoleCard>
        <RoleCard accent="#4F46E5" onClick={() => navigateHandler("Admin")}>
          <IconCircle bg="#4F46E5"><AdminPanelSettingsRounded fontSize="inherit" /></IconCircle>
          <RoleTitle>Admin</RoleTitle>
          <RoleDesc>Manage students, teachers, classes, and school notices.</RoleDesc>
        </RoleCard>
      </CardsRow>
      <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={loader}>
        <CircularProgress color="inherit" />
      </Backdrop>
      <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
    </PageWrapper>
  );
};

export default ChooseUser;

const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(180deg, #FFFDF6 0%, #EFF6FF 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
`;

const HeroSection = styled.div`
  margin-bottom: 32px;
  text-align: center;
`;

const HeroTitle = styled.h1`
  font-size: 2.4rem;
  color: #0F172A;
  margin-bottom: 8px;
`;

const HeroSubtitle = styled.p`
  font-size: 1.08rem;
  color: #64748B;
  font-weight: 600;
`;

const CardsRow = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  flex-wrap: wrap;
`;

const RoleCard = styled.div`
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 26px;
  box-shadow: 0 8px 0 #E2E8F0, 0 16px 32px rgba(15, 23, 42, 0.06);
  padding: 32px 28px;
  width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    border-color: ${({ accent }) => accent};
    transform: translateY(-4px);
  }
`;

const IconCircle = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: ${({ bg }) => bg};
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  margin-bottom: 16px;
`;

const RoleTitle = styled.h2`
  font-size: 1.35rem;
  color: #1E293B;
  margin-bottom: 8px;
`;

const RoleDesc = styled.p`
  color: #475569;
  font-size: 0.96rem;
  font-weight: 600;
  line-height: 1.55;
`;
