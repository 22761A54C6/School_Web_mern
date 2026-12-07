import { Grid, Typography } from '@mui/material';
import SeeNotice from '../../components/SeeNotice';
import styled from 'styled-components';
import CountUp from 'react-countup';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getAllSclasses } from '../../redux/sclassRelated/sclassHandle';
import { getAllStudents } from '../../redux/studentRelated/studentHandle';
import { getAllTeachers } from '../../redux/teacherRelated/teacherHandle';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import GroupRoundedIcon from '@mui/icons-material/GroupRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import MonetizationOnRoundedIcon from '@mui/icons-material/MonetizationOnRounded';

const AdminHomePage = () => {
    const dispatch = useDispatch();
    const { studentsList } = useSelector((state) => state.student);
    const { sclassesList } = useSelector((state) => state.sclass);
    const { teachersList } = useSelector((state) => state.teacher);
    const { currentUser } = useSelector((state) => state.user);

    const adminID = currentUser._id;

    useEffect(() => {
        dispatch(getAllStudents(adminID));
        dispatch(getAllSclasses(adminID, 'Sclass'));
        dispatch(getAllTeachers(adminID));
    }, [adminID, dispatch]);

    const numberOfStudents = Array.isArray(studentsList) ? studentsList.length : 0;
    const numberOfClasses = Array.isArray(sclassesList) ? sclassesList.length : 0;
    const numberOfTeachers = Array.isArray(teachersList) ? teachersList.length : 0;

    const cards = [
        {
            title: 'Total Students',
            value: numberOfStudents,
            subtitle: 'Happy learners enrolled',
            Icon: GroupRoundedIcon,
            accent: '#FF6B6B',
            soft: '#FFE4E6',
        },
        {
            title: 'Total Classes',
            value: numberOfClasses,
            subtitle: 'Active classrooms',
            Icon: SchoolRoundedIcon,
            accent: '#0EA5E9',
            soft: '#E0F2FE',
        },
        {
            title: 'Total Teachers',
            value: numberOfTeachers,
            subtitle: 'Dedicated educators',
            Icon: PersonRoundedIcon,
            accent: '#10B981',
            soft: '#D1FAE5',
        },
        {
            title: 'Fees Collection',
            value: 23000,
            prefix: '$',
            subtitle: 'This month summary',
            Icon: MonetizationOnRoundedIcon,
            accent: '#F59E0B',
            soft: '#FEF3C7',
        },
    ];

    return (
        <PageContainer>
            <HeroBanner>
                <HeaderIcon>
                    <DashboardRoundedIcon sx={{ fontSize: 30 }} />
                </HeaderIcon>
                <div>
                    <HeaderTitle>Welcome back, {currentUser.name}!</HeaderTitle>
                    <HeaderSubtitle>
                        Managing <strong>{currentUser.schoolName}</strong> — here is today&apos;s campus overview.
                    </HeaderSubtitle>
                </div>
            </HeroBanner>

            <Grid container spacing={3}>
                {cards.map(({ title, value, prefix, subtitle, Icon, accent, soft }) => (
                    <Grid item xs={12} sm={6} md={3} key={title}>
                        <StatsCard accent={accent}>
                            <CardIcon accent={accent} soft={soft}>
                                <Icon sx={{ fontSize: 28, color: accent }} />
                            </CardIcon>
                            <CardTitle>{title}</CardTitle>
                            <CardData color={accent}>
                                <CountUp start={0} end={value} duration={1.8} prefix={prefix || ''} />
                            </CardData>
                            <CardSubtitle>{subtitle}</CardSubtitle>
                        </StatsCard>
                    </Grid>
                ))}
            </Grid>

            <SeeNotice />
        </PageContainer>
    );
};

export default AdminHomePage;

const PageContainer = styled.div`
  padding: 22px 24px 36px;
  max-width: 1280px;
  margin: 0 auto;
`;

const HeroBanner = styled.div`
  background: linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 100%);
  border: 2px solid #C7D2FE;
  border-radius: 24px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  @media (max-width: 600px) {
    flex-direction: column;
    text-align: center;
  }
`;

const HeaderIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 20px;
  background: #4F46E5;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 0 #3730A3;
`;

const HeaderTitle = styled.h1`
  font-size: 1.85rem;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const HeaderSubtitle = styled.p`
  font-size: 1rem;
  color: #475569;
  font-weight: 600;
  margin: 0;
`;

const StatsCard = styled.div`
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 22px;
  padding: 20px 18px;
  text-align: center;
  box-shadow: 0 6px 0 #E2E8F0, 0 12px 24px rgba(15, 23, 42, 0.04);
  transition: all 0.2s ease;
  height: 100%;
  &:hover {
    transform: translateY(-4px);
    border-color: ${({ accent }) => accent};
  }
`;

const CardIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: ${({ soft }) => soft};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
`;

const CardTitle = styled(Typography)`
  && {
    font-size: 0.85rem;
    font-weight: 800;
    color: #64748B;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-bottom: 6px;
  }
`;

const CardData = styled.div`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 2.2rem;
  font-weight: 700;
  color: ${({ color }) => color};
  margin-bottom: 4px;
`;

const CardSubtitle = styled.p`
  font-size: 0.88rem;
  color: #64748B;
  font-weight: 600;
  margin: 0;
`;
