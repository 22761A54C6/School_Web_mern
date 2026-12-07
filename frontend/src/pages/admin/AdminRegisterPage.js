import * as React from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    TextField,
    IconButton,
    InputAdornment,
    CircularProgress,
    Box,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    SchoolRounded,
    ArrowBackRounded,
} from '@mui/icons-material';
import { registerUser } from '../../redux/userRelated/userHandle';
import styled, { keyframes } from 'styled-components';
import Popup from '../../components/Popup';

const AdminRegisterPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { status, currentUser, response, error, currentRole } = useSelector((state) => state.user);

    const [toggle, setToggle] = useState(false);
    const [loader, setLoader] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    const [emailError, setEmailError] = useState(false);
    const [passwordError, setPasswordError] = useState(false);
    const [adminNameError, setAdminNameError] = useState(false);
    const [schoolNameError, setSchoolNameError] = useState(false);
    const role = 'Admin';

    const handleSubmit = (event) => {
        event.preventDefault();

        const name = event.target.adminName.value;
        const schoolName = event.target.schoolName.value;
        const email = event.target.email.value;
        const password = event.target.password.value;

        if (!name || !schoolName || !email || !password) {
            if (!name) setAdminNameError(true);
            if (!schoolName) setSchoolNameError(true);
            if (!email) setEmailError(true);
            if (!password) setPasswordError(true);
            return;
        }

        const fields = { name, email, password, role, schoolName };
        setLoader(true);
        dispatch(registerUser(fields, role));
    };

    const handleInputChange = (event) => {
        const { name } = event.target;
        if (name === 'email') setEmailError(false);
        if (name === 'password') setPasswordError(false);
        if (name === 'adminName') setAdminNameError(false);
        if (name === 'schoolName') setSchoolNameError(false);
    };

    useEffect(() => {
        if (status === 'success' || (currentUser !== null && currentRole === 'Admin')) {
            navigate('/Admin/dashboard');
        } else if (status === 'failed') {
            setMessage(response);
            setShowPopup(true);
            setLoader(false);
        } else if (status === 'error') {
            setMessage('Network Error');
            setShowPopup(true);
            setLoader(false);
        }
    }, [status, currentUser, currentRole, navigate, error, response]);

    return (
        <FullScreenWrapper>
            <FloatingBubble style={{ top: -60, right: -60, background: '#FEF3C7', width: 250, height: 250 }} />
            <FloatingBubble style={{ bottom: -60, left: -60, background: '#D1FAE5', width: 260, height: 260 }} />

            <TopNav>
                <BackHomeLink to="/">
                    <ArrowBackRounded sx={{ fontSize: 18 }} /> Back to Home
                </BackHomeLink>
            </TopNav>

            <RegisterCard>
                <SchoolBadge>
                    <SchoolRounded sx={{ fontSize: 32, color: '#fff' }} />
                </SchoolBadge>

                <CardTitle>Create Your School</CardTitle>
                <CardSubtitle>Set up your BrightSprout Academy admin account in seconds.</CardSubtitle>

                <Box component="form" noValidate onSubmit={handleSubmit} sx={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="adminName"
                        label="Admin Full Name"
                        name="adminName"
                        autoComplete="name"
                        autoFocus
                        error={adminNameError}
                        helperText={adminNameError && 'Name is required'}
                        onChange={handleInputChange}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="schoolName"
                        label="School Name"
                        name="schoolName"
                        autoComplete="organization"
                        error={schoolNameError}
                        helperText={schoolNameError && 'School name is required'}
                        onChange={handleInputChange}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Email Address"
                        name="email"
                        autoComplete="email"
                        error={emailError}
                        helperText={emailError && 'Email is required'}
                        onChange={handleInputChange}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Password"
                        type={toggle ? 'text' : 'password'}
                        id="password"
                        autoComplete="new-password"
                        error={passwordError}
                        helperText={passwordError && 'Password is required'}
                        onChange={handleInputChange}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setToggle(!toggle)} edge="end">
                                        {toggle ? <Visibility /> : <VisibilityOff />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    <SubmitButton type="submit" disabled={loader}>
                        {loader ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Register School'}
                    </SubmitButton>

                    <FooterPrompt>
                        Already have an account?{' '}
                        <LoginLink to="/login">Sign In Here</LoginLink>
                    </FooterPrompt>
                </Box>
            </RegisterCard>

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </FullScreenWrapper>
    );
};

export default AdminRegisterPage;

const popIn = keyframes`
  0% { opacity: 0; transform: translateY(14px) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
`;

const FullScreenWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(180deg, #FFFDF6 0%, #EEF2FF 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px 40px;
  position: relative;
  overflow: hidden;
`;

const FloatingBubble = styled.div`
  position: absolute;
  border-radius: 50%;
  opacity: 0.75;
  pointer-events: none;
`;

const TopNav = styled.div`
  width: 100%;
  max-width: 500px;
  margin-bottom: 16px;
  position: relative;
  z-index: 2;
`;

const BackHomeLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  color: #334155;
  font-weight: 800;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  &:hover {
    border-color: #4F46E5;
    color: #4F46E5;
  }
`;

const RegisterCard = styled.div`
  width: 100%;
  max-width: 500px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 28px;
  padding: 34px 30px 30px;
  box-shadow: 0 10px 0 #E2E8F0, 0 22px 44px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 2;
  animation: ${popIn} 0.35s ease;
`;

const SchoolBadge = styled.div`
  width: 62px;
  height: 62px;
  border-radius: 20px;
  background: #4F46E5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  box-shadow: 0 8px 18px rgba(79, 70, 229, 0.25);
`;

const CardTitle = styled.h1`
  font-size: 2rem;
  color: #0F172A;
  margin-bottom: 4px;
  text-align: center;
`;

const CardSubtitle = styled.p`
  font-size: 0.96rem;
  color: #64748B;
  font-weight: 600;
  text-align: center;
  margin-bottom: 14px;
`;

const SubmitButton = styled.button`
  width: 100%;
  margin-top: 16px;
  padding: 14px 20px;
  border: none;
  border-radius: 16px;
  background: #4F46E5;
  color: #FFFFFF;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 5px 0 #3730A3, 0 10px 20px rgba(79, 70, 229, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  &:hover:not(:disabled) {
    transform: translateY(-2px);
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const FooterPrompt = styled.div`
  margin-top: 22px;
  padding-top: 18px;
  border-top: 2px solid #F1F5F9;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.92rem;
  color: #64748B;
  font-weight: 600;
`;

const LoginLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 10px;
  background: #E0F2FE;
  color: #0284C7;
  font-weight: 800;
  font-size: 0.88rem;
  transition: all 0.2s ease;
  &:hover {
    background: #BAE6FD;
    transform: translateY(-1px);
  }
`;
