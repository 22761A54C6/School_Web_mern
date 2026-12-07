import { Grid } from '@mui/material';
import SeeNotice from '../../components/SeeNotice';
import CountUp from 'react-countup';
import styled from 'styled-components';
import { getClassStudents, getSubjectDetails } from '../../redux/sclassRelated/sclassHandle';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import GroupRoundedIcon from '@mui/icons-material/GroupRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import QuizRoundedIcon from '@mui/icons-material/QuizRounded';
import AccessTimeFilledRoundedIcon from '@mui/icons-material/AccessTimeFilledRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';

const TeacherHomePage = () => {
    const dispatch = useDispatch();
    const { currentUser } = useSelector((state) => state.user);
    const { subjectDetails, sclassStudents } = useSelector((state) => state.sclass);

    const classID = currentUser?.teachSclass?._id;
    const subjectID = currentUser?.teachSubject?._id;

    useEffect(() => {
        if (subjectID) dispatch(getSubjectDetails(subjectID, 'Subject'));
        if (classID) dispatch(getClassStudents(classID));
    }, [dispatch, subjectID, classID]);

    const numberOfStudents = Array.isArray(sclassStudents) ? sclassStudents.length : 0;
    const numberOfSessions = Number(subjectDetails?.sessions) || 0;

    const cards = [
        {
            title: 'Class Students',
            value: numberOfStudents,
            sub: 'Students in your class',
            Icon: GroupRoundedIcon,
            accent: '#0EA5E9',
            soft: '#E0F2FE',
        },
        {
            title: 'Total Lessons',
            value: numberOfSessions,
            sub: 'Planned subject sessions',
            Icon: MenuBookRoundedIcon,
            accent: '#10B981',
            soft: '#D1FAE5',
        },
        {
            title: 'Tests Taken',
            value: 24,
            sub: 'Assessments completed',
            Icon: QuizRoundedIcon,
            accent: '#F59E0B',
            soft: '#FEF3C7',
        },
        {
            title: 'Teaching Hours',
            value: 30,
            suffix: ' hrs',
            sub: 'Classroom time logged',
            Icon: AccessTimeFilledRoundedIcon,
            accent: '#FF6B6B',
            soft: '#FFE4E6',
        },
    ];

    return (
        <PageContainer>
            <HeroBanner>
                <HeroIcon>
                    <AutoStoriesRoundedIcon sx={{ fontSize: 30 }} />
                </HeroIcon>
                <div>
                    <HeroTitle>Welcome back, {currentUser?.name}!</HeroTitle>
                    <HeroSubtitle>
                        Teaching <strong>{currentUser?.teachSubject?.subName || 'your subject'}</strong> • Class{' '}
                        {currentUser?.teachSclass?.sclassName || ''}
                    </HeroSubtitle>
                </div>
            </HeroBanner>

            <Grid container spacing={3}>
                {cards.map(({ title, value, suffix, sub, Icon, accent, soft }) => (
                    <Grid item xs={12} sm={6} md={3} key={title}>
                        <StatsCard accent={accent}>
                            <IconWrap soft={soft}>
                                <Icon sx={{ fontSize: 28, color: accent }} />
                            </IconWrap>
                            <CardTitle>{title}</CardTitle>
                            <CardData color={accent}>
                                <CountUp start={0} end={value} duration={1.8} suffix={suffix || ''} />
                            </CardData>
                            <CardSub>{sub}</CardSub>
                        </StatsCard>
                    </Grid>
                ))}
            </Grid>

            <SeeNotice />
        </PageContainer>
    );
};

export default TeacherHomePage;

const PageContainer = styled.div`
  padding: 28px 24px 40px;
  max-width: 1280px;
  margin: 0 auto;
`;

const HeroBanner = styled.div`
  background: linear-gradient(135deg, #D1FAE5 0%, #E0F2FE 100%);
  border: 2px solid #A7F3D0;
  border-radius: 26px;
  padding: 24px 28px;
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 28px;
  @media (max-width: 600px) {
    flex-direction: column;
    text-align: center;
  }
`;

const HeroIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 20px;
  background: #10B981;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 0 #059669;
`;

const HeroTitle = styled.h1`
  font-size: 1.8rem;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const HeroSubtitle = styled.p`
  font-size: 0.98rem;
  color: #475569;
  font-weight: 600;
  margin: 0;
`;

const StatsCard = styled.div`
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 24px;
  padding: 22px 18px;
  text-align: center;
  box-shadow: 0 6px 0 #E2E8F0, 0 12px 24px rgba(15, 23, 42, 0.04);
  transition: all 0.2s ease;
  height: 100%;
  &:hover {
    transform: translateY(-4px);
    border-color: ${({ accent }) => accent};
  }
`;

const IconWrap = styled.div`
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: ${({ soft }) => soft};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
`;

const CardTitle = styled.h3`
  font-size: 0.85rem;
  font-weight: 800;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin: 0 0 6px 0;
`;

const CardData = styled.div`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 2.1rem;
  font-weight: 700;
  color: ${({ color }) => color};
  margin-bottom: 4px;
`;

const CardSub = styled.p`
  font-size: 0.86rem;
  color: #64748B;
  font-weight: 600;
  margin: 0;
`;
