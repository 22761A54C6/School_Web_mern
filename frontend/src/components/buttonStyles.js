import styled from 'styled-components';
import { Button } from '@mui/material';

const baseButton = `
  color: white;
  border-radius: 14px;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  text-transform: none;
  padding: 10px 20px;
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
  }
  &:active {
    transform: translateY(0);
  }
`;

export const RedButton = styled(Button)`
  && {
    ${baseButton}
    background: #FF6B6B;
    margin-left: 4px;
    box-shadow: 0 4px 0 #E11D48;
    &:hover {
      background: #F43F5E;
      box-shadow: 0 5px 0 #BE123C;
    }
  }
`;

export const BlackButton = styled(Button)`
  && {
    ${baseButton}
    background: #1E293B;
    margin-left: 4px;
    box-shadow: 0 4px 0 #0F172A;
    &:hover {
      background: #334155;
      box-shadow: 0 5px 0 #0F172A;
    }
  }
`;

export const DarkRedButton = styled(Button)`
  && {
    ${baseButton}
    background: #EF4444;
    box-shadow: 0 4px 0 #B91C1C;
    &:hover {
      background: #DC2626;
      box-shadow: 0 5px 0 #991B1B;
    }
  }
`;

export const BlueButton = styled(Button)`
  && {
    ${baseButton}
    background: #0EA5E9;
    box-shadow: 0 4px 0 #0284C7;
    &:hover {
      background: #0284C7;
      box-shadow: 0 5px 0 #0369A1;
    }
  }
`;

export const PurpleButton = styled(Button)`
  && {
    ${baseButton}
    background: #4F46E5;
    box-shadow: 0 4px 0 #3730A3;
    &:hover {
      background: #4338CA;
      box-shadow: 0 5px 0 #312E81;
    }
  }
`;

export const LightPurpleButton = styled(Button)`
  && {
    ${baseButton}
    background: #0EA5E9;
    box-shadow: 0 4px 0 #0284C7;
    &:hover {
      background: #0284C7;
      box-shadow: 0 5px 0 #0369A1;
    }
  }
`;

export const GreenButton = styled(Button)`
  && {
    ${baseButton}
    background: #10B981;
    box-shadow: 0 4px 0 #059669;
    &:hover {
      background: #059669;
      box-shadow: 0 5px 0 #047857;
    }
  }
`;

export const BrownButton = styled(Button)`
  && {
    ${baseButton}
    background: #F59E0B;
    box-shadow: 0 4px 0 #D97706;
    &:hover {
      background: #D97706;
      box-shadow: 0 5px 0 #B45309;
    }
  }
`;

export const IndigoButton = styled(Button)`
  && {
    ${baseButton}
    background: #4F46E5;
    box-shadow: 0 4px 0 #3730A3;
    &:hover {
      background: #4338CA;
      box-shadow: 0 5px 0 #312E81;
    }
  }
`;
