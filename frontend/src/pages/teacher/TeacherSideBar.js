import * as React from 'react';
import { Divider, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useSelector } from 'react-redux';

import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ExitToAppRoundedIcon from '@mui/icons-material/ExitToAppRounded';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import AnnouncementOutlinedIcon from '@mui/icons-material/AnnouncementOutlined';
import ClassOutlinedIcon from '@mui/icons-material/ClassOutlined';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';

const TeacherSideBar = () => {
    const { currentUser } = useSelector((state) => state.user);
    const sclassName = currentUser.teachSclass;
    const location = useLocation();

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === '/' || location.pathname === '/Teacher/dashboard';
        }
        return location.pathname.startsWith(path);
    };

    const navItems = [
        { to: '/', label: 'Home', Icon: HomeRoundedIcon },
        { to: '/Teacher/class', label: `Class ${sclassName?.sclassName || 'Details'}`, Icon: ClassOutlinedIcon },
        { to: '/Teacher/complain', label: 'Complain', Icon: AnnouncementOutlinedIcon },
    ];

    return (
        <SidebarContainer>
            <SidebarHeader>
                <HeaderIcon>
                    <AutoStoriesRoundedIcon sx={{ fontSize: 22 }} />
                </HeaderIcon>
                <div>
                    <HeaderTitle>Teacher Hub</HeaderTitle>
                    <HeaderSubtitle>Classroom Tools</HeaderSubtitle>
                </div>
            </SidebarHeader>

            <NavSection>
                <SectionLabel>Navigation</SectionLabel>
                {navItems.map(({ to, label, Icon }) => {
                    const active = isActive(to);
                    return (
                        <NavItem key={to} component={Link} to={to} active={active ? 1 : 0}>
                            <NavIcon active={active ? 1 : 0}>
                                <Icon />
                            </NavIcon>
                            <NavText primary={label} active={active ? 1 : 0} />
                        </NavItem>
                    );
                })}
            </NavSection>

            <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.18)' }} />

            <NavSection>
                <SectionLabel>Account</SectionLabel>
                <NavItem component={Link} to="/Teacher/profile" active={isActive('/Teacher/profile') ? 1 : 0}>
                    <NavIcon active={isActive('/Teacher/profile') ? 1 : 0}>
                        <AccountCircleOutlinedIcon />
                    </NavIcon>
                    <NavText primary="Profile" active={isActive('/Teacher/profile') ? 1 : 0} />
                </NavItem>
                <NavItem component={Link} to="/logout" active={isActive('/logout') ? 1 : 0} className="logout-item">
                    <NavIcon active={isActive('/logout') ? 1 : 0}>
                        <ExitToAppRoundedIcon />
                    </NavIcon>
                    <NavText primary="Logout" active={isActive('/logout') ? 1 : 0} />
                </NavItem>
            </NavSection>
        </SidebarContainer>
    );
};

export default TeacherSideBar;

const SidebarContainer = styled.div`
  padding: 12px 0 24px;
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 64px);
`;

const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px 20px;
`;

const HeaderIcon = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: #F59E0B;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
`;

const HeaderTitle = styled.div`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  color: #FFFFFF;
`;

const HeaderSubtitle = styled.div`
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
`;

const NavSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const SectionLabel = styled.div`
  color: rgba(255, 255, 255, 0.65);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  padding: 6px 20px;
`;

const NavItem = styled(ListItemButton)`
  && {
    margin: 3px 10px;
    border-radius: 14px;
    padding: 10px 14px;
    background: ${({ active }) => (active ? 'rgba(255, 255, 255, 0.2)' : 'transparent')};
    border: 1.5px solid ${({ active }) => (active ? 'rgba(255, 255, 255, 0.3)' : 'transparent')};
    transition: all 0.2s ease;
    &:hover {
      background: rgba(255, 255, 255, 0.14);
      transform: translateX(3px);
    }
    &.logout-item:hover {
      background: rgba(244, 63, 94, 0.28);
    }
  }
`;

const NavIcon = styled(ListItemIcon)`
  && {
    min-width: 38px;
    color: ${({ active }) => (active ? '#FDE68A' : 'rgba(255, 255, 255, 0.85)')};
  }
`;

const NavText = styled(ListItemText)`
  && {
    .MuiListItemText-primary {
      color: #FFFFFF;
      font-weight: ${({ active }) => (active ? 800 : 600)};
      font-size: 14px;
    }
  }
`;
