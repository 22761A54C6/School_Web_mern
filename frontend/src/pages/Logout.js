import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { authLogout } from '../redux/userRelated/userSlice';
import styled from 'styled-components';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';

const Logout = () => {
    const currentUser = useSelector((state) => state.user.currentUser);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleLogout = () => {
        dispatch(authLogout());
        navigate('/');
    };

    const handleCancel = () => {
        navigate(-1);
    };

    return (
        <PageWrap>
            <LogoutCard>
                <IconBadge>
                    <LogoutRoundedIcon sx={{ fontSize: 32, color: '#E11D48' }} />
                </IconBadge>
                <UserTitle>See you soon, {currentUser?.name}!</UserTitle>
                <LogoutMessage>Are you sure you want to sign out of BrightSprout?</LogoutMessage>
                <ButtonsRow>
                    <CancelBtn type="button" onClick={handleCancel}>Stay Signed In</CancelBtn>
                    <LogoutBtn type="button" onClick={handleLogout}>Yes, Sign Out</LogoutBtn>
                </ButtonsRow>
            </LogoutCard>
        </PageWrap>
    );
};

export default Logout;

const PageWrap = styled.div`
  min-height: calc(100vh - 100px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const LogoutCard = styled.div`
  width: 100%;
  max-width: 420px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 26px;
  padding: 36px 28px;
  text-align: center;
  box-shadow: 0 8px 0 #E2E8F0, 0 20px 36px rgba(15, 23, 42, 0.08);
`;

const IconBadge = styled.div`
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  border-radius: 20px;
  background: #FFE4E6;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const UserTitle = styled.h2`
  font-size: 1.6rem;
  color: #0F172A;
  margin-bottom: 8px;
`;

const LogoutMessage = styled.p`
  margin-bottom: 24px;
  font-size: 1rem;
  color: #64748B;
  font-weight: 600;
`;

const ButtonsRow = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
`;

const BaseBtn = styled.button`
  padding: 12px 22px;
  border-radius: 14px;
  font-family: 'Nunito', sans-serif;
  font-size: 0.96rem;
  font-weight: 800;
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease;
  &:hover {
    transform: translateY(-2px);
  }
`;

const LogoutBtn = styled(BaseBtn)`
  background: #FF6B6B;
  color: #FFFFFF;
  box-shadow: 0 4px 0 #E11D48;
`;

const CancelBtn = styled(BaseBtn)`
  background: #F1F5F9;
  color: #334155;
  box-shadow: 0 4px 0 #CBD5E1;
`;
