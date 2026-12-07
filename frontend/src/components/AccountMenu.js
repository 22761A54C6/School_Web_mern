import React, { useState } from 'react';
import { Box, Avatar, Menu, MenuItem, ListItemIcon, Divider, IconButton, Tooltip } from '@mui/material';
import { AccountCircleRounded, LogoutRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

const ROLE_COLORS = {
    Admin: '#4F46E5',
    Teacher: '#10B981',
    Student: '#0EA5E9',
};

const AccountMenu = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const { currentRole, currentUser } = useSelector((state) => state.user);

    const handleClick = (event) => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);
    const accent = ROLE_COLORS[currentRole] || '#0EA5E9';

    return (
        <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <RolePill accent={accent}>{currentRole}</RolePill>
                <Tooltip title="Account menu">
                    <IconButton
                        onClick={handleClick}
                        size="small"
                        aria-controls={open ? 'account-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                    >
                        <GradientAvatar accent={accent}>
                            {String(currentUser?.name || 'U').charAt(0).toUpperCase()}
                        </GradientAvatar>
                    </IconButton>
                </Tooltip>
            </Box>
            <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: 'visible',
                        mt: 1.5,
                        borderRadius: '18px',
                        border: '2px solid #E2E8F0',
                        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.12)',
                        minWidth: 190,
                    },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
                <MenuItem component={Link} to={`/${currentRole}/profile`} sx={{ fontWeight: 700, borderRadius: '12px', mx: 1, my: 0.5 }}>
                    <ListItemIcon>
                        <AccountCircleRounded fontSize="small" sx={{ color: accent }} />
                    </ListItemIcon>
                    Profile
                </MenuItem>
                <Divider sx={{ my: 0.5 }} />
                <MenuItem component={Link} to="/logout" sx={{ fontWeight: 700, color: '#E11D48', borderRadius: '12px', mx: 1, my: 0.5 }}>
                    <ListItemIcon>
                        <LogoutRounded fontSize="small" sx={{ color: '#E11D48' }} />
                    </ListItemIcon>
                    Logout
                </MenuItem>
            </Menu>
        </>
    );
};

export default AccountMenu;

const RolePill = styled.span`
  font-size: 0.78rem;
  font-weight: 800;
  padding: 5px 12px;
  border-radius: 999px;
  background: ${({ accent }) => `${accent}18`};
  color: ${({ accent }) => accent};
  border: 1.5px solid ${({ accent }) => `${accent}40`};
  @media (max-width: 600px) {
    display: none;
  }
`;

const GradientAvatar = styled(Avatar)`
  && {
    background: ${({ accent }) => accent};
    color: #fff;
    font-weight: 800;
    font-family: 'Fredoka', 'Nunito', sans-serif;
    border: 2px solid #FFFFFF;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.15);
  }
`;
