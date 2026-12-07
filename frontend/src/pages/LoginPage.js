import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import {
    TextField,
    MenuItem,
    IconButton,
    InputAdornment,
    CircularProgress,
    Box,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    SchoolRounded,
    AutoStoriesRounded,
    AdminPanelSettingsRounded,
    ArrowBackRounded,
} from '@mui/icons-material';
import styled, { keyframes } from 'styled-components';
import { loginUser } from '../redux/userRelated/userHandle';
import { underControl } from '../redux/userRelated/userSlice';
import Popup from '../components/Popup';

const ROLE_CONFIG = {
    Student: {
        label: 'Student',
        tagline: 'Select your school and sign in with your roll number and password.',
        accent: '#0EA5E9',
        dark: '#0284C7',
        soft: '#E0F2FE',
        Icon: SchoolRounded,
    },
    Teacher: {
        label: 'Teacher',
        tagline: 'Sign in with your teacher email to manage attendance, grades & class rosters.',
        accent: '#10B981',
        dark: '#059669',
        soft: '#D1FAE5',
        Icon: AutoStoriesRounded,
    },
    Admin: {
        label: 'Admin',
        tagline: 'Sign in with your school admin email to manage your entire campus.',
        accent: '#4F46E5',
        dark: '#4338CA',
        soft: '#EEF2FF',
        Icon: AdminPanelSettingsRounded,
    },
};

const LoginPage = ({ role, defaultRole = 'Student' }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { status, currentUser, response, error, currentRole } = useSelector((state) => state.user);

    const [selectedRole, setSelectedRole] = useState(role || defaultRole || 'Student');
    const [toggle, setToggle] = useState(false);
    const [loader, setLoader] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [message, setMessage] = useState('');

    const [emailError, setEmailError] = useState(false);
    const [passwordError, setPasswordError] = useState(false);
    const [rollNumberError, setRollNumberError] = useState(false);
    const [schoolError, setSchoolError] = useState(false);

    const [schoolsList, setSchoolsList] = useState([]);
    const [schoolsLoading, setSchoolsLoading] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState('');

    useEffect(() => {
        if (role || defaultRole) {
            setSelectedRole(role || defaultRole);
        }
    }, [role, defaultRole]);

    useEffect(() => {
        let active = true;
        const fetchSchools = async () => {
            setSchoolsLoading(true);
            try {
                const res = await axios.get(`${process.env.REACT_APP_BASE_URL}/Schools`);
                if (active && Array.isArray(res.data)) {
                    setSchoolsList(res.data);
                } else if (active) {
                    setSchoolsList([]);
                }
            } catch (err) {
                if (active) setSchoolsList([]);
            } finally {
                if (active) setSchoolsLoading(false);
            }
        };
        fetchSchools();
        return () => {
            active = false;
        };
    }, []);

    const handleRoleSwitch = (nextRole) => {
        setSelectedRole(nextRole);
        setEmailError(false);
        setPasswordError(false);
        setRollNumberError(false);
        setSchoolError(false);
        dispatch(underControl());
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (schoolsList.length > 0 && !selectedSchool) {
            setSchoolError(true);
        }

        if (selectedRole === 'Student') {
            const rollNum = event.target.rollNumber.value;
            const password = event.target.password.value;

            if ((schoolsList.length > 0 && !selectedSchool) || !rollNum || !password) {
                if (!rollNum) setRollNumberError(true);
                if (!password) setPasswordError(true);
                return;
            }
            setLoader(true);
            const payload = selectedSchool
                ? { rollNum, password, schoolId: selectedSchool }
                : { rollNum, password };
            dispatch(loginUser(payload, 'Student'));
        } else {
            const email = event.target.email.value;
            const password = event.target.password.value;

            if ((schoolsList.length > 0 && !selectedSchool) || !email || !password) {
                if (!email) setEmailError(true);
                if (!password) setPasswordError(true);
                return;
            }
            setLoader(true);
            const payload = selectedSchool
                ? { email, password, schoolId: selectedSchool }
                : { email, password };
            dispatch(loginUser(payload, selectedRole));
        }
    };

    const handleInputChange = (event) => {
        const { name } = event.target;
        if (name === 'email') setEmailError(false);
        if (name === 'password') setPasswordError(false);
        if (name === 'rollNumber') setRollNumberError(false);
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
        } else if (status === 'failed') {
            setMessage(response);
            setShowPopup(true);
            setLoader(false);
        } else if (status === 'error') {
            setMessage('Network Error');
            setShowPopup(true);
            setLoader(false);
        }
    }, [status, currentRole, navigate, error, response, currentUser]);

    const activeCfg = ROLE_CONFIG[selectedRole];
    const ActiveIcon = activeCfg.Icon;

    return (
        <FullScreenWrapper>
            <FloatingBubble style={{ top: -60, left: -60, background: '#FEF3C7', width: 240, height: 240 }} />
            <FloatingBubble style={{ bottom: -70, right: -50, background: '#E0F2FE', width: 280, height: 280 }} />

            <TopNav>
                <BackHomeLink to="/">
                    <ArrowBackRounded sx={{ fontSize: 18 }} /> Back to Home
                </BackHomeLink>
            </TopNav>

            <LoginCard>
                <RoleIconBadge bg={activeCfg.accent}>
                    <ActiveIcon sx={{ fontSize: 32, color: '#fff' }} />
                </RoleIconBadge>

                <CardTitle>Welcome Back!</CardTitle>
                <CardSubtitle>Choose your role below and sign in to BrightSprout</CardSubtitle>

                <RoleSwitcher role="tablist" aria-label="Select login role">
                    {Object.keys(ROLE_CONFIG).map((roleKey) => {
                        const cfg = ROLE_CONFIG[roleKey];
                        const IconComp = cfg.Icon;
                        const active = selectedRole === roleKey;
                        return (
                            <RoleTab
                                key={roleKey}
                                type="button"
                                active={active}
                                accent={cfg.accent}
                                soft={cfg.soft}
                                dark={cfg.dark}
                                onClick={() => handleRoleSwitch(roleKey)}
                            >
                                <IconComp sx={{ fontSize: 18 }} />
                                <span>{cfg.label}</span>
                            </RoleTab>
                        );
                    })}
                </RoleSwitcher>

                <RoleHelperBox soft={activeCfg.soft} dark={activeCfg.dark}>
                    {activeCfg.tagline}
                </RoleHelperBox>

                <Box component="form" noValidate onSubmit={handleSubmit} sx={{ width: '100%' }}>
                    <TextField
                        select
                        margin="normal"
                        required={schoolsList.length > 0}
                        fullWidth
                        id="schoolId"
                        name="schoolId"
                        label={schoolsLoading ? 'Loading schools...' : 'Select School'}
                        value={selectedSchool}
                        error={schoolError}
                        helperText={
                            schoolError
                                ? 'Please select your school'
                                : schoolsList.length === 0 && !schoolsLoading
                                    ? 'No schools registered yet'
                                    : ''
                        }
                        onChange={(e) => {
                            setSelectedSchool(e.target.value);
                            setSchoolError(false);
                        }}
                    >
                        {schoolsList.length === 0 ? (
                            <MenuItem value="" disabled>
                                No schools available
                            </MenuItem>
                        ) : (
                            schoolsList.map((school) => (
                                <MenuItem key={school._id} value={school._id}>
                                    {school.schoolName}
                                </MenuItem>
                            ))
                        )}
                    </TextField>

                    {selectedRole === 'Student' ? (
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="rollNumber"
                            label="Roll Number"
                            name="rollNumber"
                            type="number"
                            error={rollNumberError}
                            helperText={rollNumberError && 'Roll Number is required'}
                            onChange={handleInputChange}
                        />
                    ) : (
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label={`${selectedRole} Email Address`}
                            name="email"
                            autoComplete="email"
                            error={emailError}
                            helperText={emailError && 'Email is required'}
                            onChange={handleInputChange}
                        />
                    )}

                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Password"
                        type={toggle ? 'text' : 'password'}
                        id="password"
                        autoComplete="current-password"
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

                    <SubmitButton type="submit" accent={activeCfg.accent} dark={activeCfg.dark} disabled={loader}>
                        {loader ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : `Sign In as ${selectedRole}`}
                    </SubmitButton>

                    {selectedRole === 'Admin' && (
                        <FooterPrompt>
                            New school on BrightSprout?{' '}
                            <RegisterLink to="/Adminregister">Create a School Account</RegisterLink>
                        </FooterPrompt>
                    )}
                </Box>
            </LoginCard>

            <Popup message={message} setShowPopup={setShowPopup} showPopup={showPopup} />
        </FullScreenWrapper>
    );
};

export default LoginPage;

const popIn = keyframes`
  0% { opacity: 0; transform: translateY(14px) scale(0.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
`;

const FullScreenWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  background: linear-gradient(180deg, #FFFDF6 0%, #EFF6FF 100%);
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
  max-width: 480px;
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
    border-color: #0EA5E9;
    color: #0284C7;
  }
`;

const LoginCard = styled.div`
  width: 100%;
  max-width: 480px;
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
  @media (max-width: 480px) {
    padding: 26px 20px;
  }
`;

const RoleIconBadge = styled.div`
  width: 62px;
  height: 62px;
  border-radius: 20px;
  background: ${({ bg }) => bg};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.14);
  transition: background 0.25s ease;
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
  margin-bottom: 20px;
`;

const RoleSwitcher = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  width: 100%;
  background: #F1F5F9;
  padding: 6px;
  border-radius: 18px;
  margin-bottom: 14px;
`;

const RoleTab = styled.button`
  border: 2px solid ${({ active, accent }) => (active ? accent : 'transparent')};
  background: ${({ active }) => (active ? '#FFFFFF' : 'transparent')};
  color: ${({ active, dark }) => (active ? dark : '#475569')};
  border-radius: 13px;
  padding: 10px 8px;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  font-size: 0.92rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: ${({ active }) => (active ? '0 3px 10px rgba(15, 23, 42, 0.08)' : 'none')};
  transition: all 0.2s ease;
  &:hover {
    color: ${({ dark }) => dark};
  }
`;

const RoleHelperBox = styled.div`
  width: 100%;
  padding: 10px 14px;
  border-radius: 14px;
  background: ${({ soft }) => soft};
  color: ${({ dark }) => dark};
  font-size: 0.88rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 6px;
`;

const SubmitButton = styled.button`
  width: 100%;
  margin-top: 18px;
  padding: 14px 20px;
  border: none;
  border-radius: 16px;
  background: ${({ accent }) => accent};
  color: #FFFFFF;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 5px 0 ${({ dark }) => dark}, 0 10px 20px rgba(15, 23, 42, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  &:hover:not(:disabled) {
    transform: translateY(-2px);
  }
  &:active:not(:disabled) {
    transform: translateY(1px);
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

const RegisterLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 10px;
  background: #EEF2FF;
  color: #4338CA;
  font-weight: 800;
  font-size: 0.88rem;
  transition: all 0.2s ease;
  &:hover {
    background: #E0E7FF;
    transform: translateY(-1px);
  }
`;
