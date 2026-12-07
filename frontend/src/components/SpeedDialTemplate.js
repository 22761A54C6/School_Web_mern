import React from 'react';
import { SpeedDial, SpeedDialAction, styled } from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';

const SpeedDialTemplate = ({ actions }) => {
    return (
        <CustomSpeedDial
            ariaLabel="Quick Actions"
            icon={<TuneIcon />}
            direction="left"
            FabProps={{ size: 'medium' }}
        >
            {actions.map((action) => (
                <SpeedDialAction
                    key={action.name}
                    icon={action.icon}
                    tooltipTitle={action.name}
                    onClick={action.action}
                    sx={{
                        '& .MuiSpeedDialAction-fab': {
                            backgroundColor: '#0EA5E9',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: '#0284C7',
                                transform: 'scale(1.08)',
                            },
                        },
                    }}
                />
            ))}
        </CustomSpeedDial>
    );
};

export default SpeedDialTemplate;

const CustomSpeedDial = styled(SpeedDial)`
  .MuiSpeedDial-fab {
    background: #0EA5E9;
    color: white;
    box-shadow: 0 6px 0 #0284C7, 0 12px 20px rgba(14, 165, 233, 0.28);
    transition: all 0.2s ease;

    &:hover {
      background: #0284C7;
      transform: scale(1.05);
    }
  }

  .MuiSpeedDial-actions {
    padding: 8px;
  }

  .MuiSpeedDialAction-staticTooltip {
    background: #FFFFFF;
    color: #1E293B;
    font-weight: 800;
    border-radius: 10px;
    border: 2px solid #E2E8F0;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.1);
  }
`;
