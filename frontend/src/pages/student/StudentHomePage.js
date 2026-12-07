import React, { useEffect, useState } from 'react';
import { Grid } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { calculateOverallAttendancePercentage } from '../../components/attendanceCalculator';
import CustomPieChart from '../../components/CustomPieChart';
import { getUserDetails } from '../../redux/userRelated/userHandle';
import styled from 'styled-components';
import SeeNotice from '../../components/SeeNotice';
import CountUp from 'react-countup';
import { getSubjectList } from '../../redux/sclassRelated/sclassHandle';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import EmojiPeopleRoundedIcon from '@mui/icons-material/EmojiPeopleRounded';

const StudentHomePage = () => {
    const dispatch = useDispatch();
    const { userDetails, currentUser, loading, response } = useSelector((state) => state.user);
    const { subjectsList } = useSelector((state) => state.sclass);

    const [subjectAttendance, setSubjectAttendance] = useState([]);
    const classID = currentUser?.sclassName?._id;

    useEffect(() => {
        if (currentUser?._id) {
            dispatch(getUserDetails(currentUser._id, 'Student'));
        }
        if (classID) {
            dispatch(getSubjectList(classID, 'ClassSubjects'));
        }
    }, [dispatch, currentUser?._id, classID]);

    const numberOfSubjects = Array.isArray(subjectsList) ? subjectsList.length : 0;

    useEffect(() => {
        if (userDetails) {
            setSubjectAttendance(userDetails.attendance || []);
        }
    }, [userDetails]);

    const overallAttendancePercentage = calculateOverallAttendancePercentage(subjectAttendance);
    const overallAbsentPercentage = 100 - overallAttendancePercentage;

    const chartData = [
        { name: 'Present', value: overallAttendancePercentage },
        { name: 'Absent', value: overallAbsentPercentage },
    ];

    const statCards = [
        {
            label: 'Total Subjects',
            value: numberOfSubjects,
            sub: 'Subjects in your class',
            Icon: MenuBookRoundedIcon,
            accent: '#0EA5E9',
            soft: '#E0F2FE',
        },
        {
            label: 'Assignments',
            value: 15,
            sub: 'Active practice tasks',
            Icon: AssignmentRoundedIcon,
            accent: '#F59E0B',
            soft: '#FEF3C7',
        },
        {
            label: 'Current Class',
            textValue: currentUser?.sclassName?.sclassName || 'N/A',
            sub: 'Enrolled classroom',
            Icon: SchoolRoundedIcon,
            accent: '#10B981',
            soft: '#D1FAE5',
        },
        {
            label: 'Attendance',
            value: Math.round(overallAttendancePercentage || 0),
            suffix: '%',
            sub: 'Overall presence',
            Icon: TrendingUpRoundedIcon,
            accent: '#FF6B6B',
            soft: '#FFE4E6',
        },
    ];

    return (
        <PageContainer>
            <HeroBanner>
                <HeroLeft>
                    <HeroIcon>
                        <EmojiPeopleRoundedIcon sx={{ fontSize: 30 }} />
                    </HeroIcon>
                    <div>
                        <HeroTitle>Hi {currentUser?.name}! Ready to learn today?</HeroTitle>
                        <HeroSubtitle>
                            Class {currentUser?.sclassName?.sclassName || ''} • Here is your daily learning snapshot
                        </HeroSubtitle>
                    </div>
                </HeroLeft>
                <AttendancePill>
                    Attendance: {Number(overallAttendancePercentage || 0).toFixed(0)}%
                </AttendancePill>
            </HeroBanner>

            <Grid container spacing={3}>
                {statCards.map(({ label, value, textValue, suffix, sub, Icon, accent, soft }) => (
                    <Grid item xs={12} sm={6} md={3} key={label}>
                        <StatsCard accent={accent}>
                            <IconWrap soft={soft}>
                                <Icon sx={{ fontSize: 28, color: accent }} />
                            </IconWrap>
                            <CardLabel>{label}</CardLabel>
                            <CardValue color={accent}>
                                {textValue !== undefined ? (
                                    textValue
                                ) : (
                                    <CountUp start={0} end={value} duration={1.6} suffix={suffix || ''} />
                                )}
                            </CardValue>
                            <CardSub>{sub}</CardSub>
                        </StatsCard>
                    </Grid>
                ))}
            </Grid>

            <ChartCard>
                <SectionTitle>Attendance Overview</SectionTitle>
                <SectionSub>Your attendance across all subjects</SectionSub>
                {response ? (
                    <EmptyBox>
                        <EmptyEmoji>🎒</EmptyEmoji>
                        <EmptyTitle>No Attendance Recorded Yet</EmptyTitle>
                        <EmptyDesc>Your attendance chart will appear as soon as classes begin.</EmptyDesc>
                    </EmptyBox>
                ) : loading ? (
                    <EmptyBox>
                        <EmptyTitle>Loading attendance...</EmptyTitle>
                    </EmptyBox>
                ) : Array.isArray(subjectAttendance) && subjectAttendance.length > 0 ? (
                    <CustomPieChart data={chartData} title="Present vs Absent" />
                ) : (
                    <EmptyBox>
                        <EmptyEmoji>🎒</EmptyEmoji>
                        <EmptyTitle>No Attendance Recorded Yet</EmptyTitle>
                        <EmptyDesc>Your attendance chart will appear as soon as classes begin.</EmptyDesc>
                    </EmptyBox>
                )}
            </ChartCard>

            <SeeNotice />
        </PageContainer>
    );
};

export default StudentHomePage;

const PageContainer = styled.div`
  padding: 28px 24px 40px;
  max-width: 1280px;
  margin: 0 auto;
`;

const HeroBanner = styled.div`
  background: linear-gradient(135deg, #E0F2FE 0%, #FEF3C7 100%);
  border: 2px solid #BAE6FD;
  border-radius: 26px;
  padding: 24px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 28px;
`;

const HeroLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
`;

const HeroIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 20px;
  background: #0EA5E9;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 0 #0284C7;
`;

const HeroTitle = styled.h1`
  font-size: 1.75rem;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const HeroSubtitle = styled.p`
  font-size: 0.98rem;
  color: #475569;
  font-weight: 600;
  margin: 0;
`;

const AttendancePill = styled.div`
  padding: 10px 18px;
  border-radius: 999px;
  background: #FFFFFF;
  border: 2px solid #BAE6FD;
  color: #0284C7;
  font-weight: 800;
  font-size: 0.95rem;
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

const CardLabel = styled.div`
  font-size: 0.82rem;
  font-weight: 800;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
`;

const CardValue = styled.div`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 2rem;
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

const ChartCard = styled.div`
  margin-top: 28px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 6px 0 #E2E8F0;
`;

const SectionTitle = styled.h2`
  font-size: 1.4rem;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const SectionSub = styled.p`
  font-size: 0.94rem;
  color: #64748B;
  font-weight: 600;
  margin: 0 0 16px 0;
`;

const EmptyBox = styled.div`
  padding: 36px 20px;
  text-align: center;
  background: #F8FAFC;
  border: 2px dashed #CBD5E1;
  border-radius: 20px;
`;

const EmptyEmoji = styled.div`
  font-size: 46px;
  margin-bottom: 10px;
`;

const EmptyTitle = styled.h3`
  font-size: 1.2rem;
  color: #1E293B;
  margin: 0 0 6px 0;
`;

const EmptyDesc = styled.p`
  font-size: 0.94rem;
  color: #64748B;
  font-weight: 600;
  margin: 0;
`;
