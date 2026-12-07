import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getAllNotices } from '../redux/noticeRelated/noticeHandle';
import { CircularProgress, Typography } from '@mui/material';
import TableViewTemplate from './TableViewTemplate';
import styled from 'styled-components';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

const SeeNotice = () => {
    const dispatch = useDispatch();

    const { currentUser, currentRole } = useSelector((state) => state.user);
    const { noticesList, loading, error, response } = useSelector((state) => state.notice);

    useEffect(() => {
        if (currentUser && currentRole === 'Admin') {
            dispatch(getAllNotices(currentUser._id, 'Notice'));
        } else if (currentUser && currentUser.school) {
            dispatch(getAllNotices(currentUser.school._id, 'Notice'));
        }
    }, [dispatch, currentRole, currentUser]);

    if (error) {
        console.log(error);
    }

    const noticeColumns = [
        { id: 'title', label: 'Title', minWidth: 170 },
        { id: 'details', label: 'Details', minWidth: 100 },
        { id: 'date', label: 'Date', minWidth: 170 },
    ];

    const noticeRows = (Array.isArray(noticesList) ? noticesList : [])
        .filter((notice) => notice && notice._id)
        .map((notice) => {
            const date = new Date(notice.date);
            const dateString = date.toString() !== 'Invalid Date' ? date.toISOString().substring(0, 10) : 'Invalid Date';
            return {
                title: notice.title || '',
                details: notice.details || '',
                date: dateString,
                id: notice._id,
            };
        });

    return (
        <Container>
            <SectionTopRow>
                <HeaderLeft>
                    <NoticeBadge>
                        <CampaignRoundedIcon sx={{ fontSize: 22, color: '#D97706' }} />
                    </NoticeBadge>
                    <div>
                        <Title>School Notice Board</Title>
                        <Subtitle>Latest announcements and upcoming school events</Subtitle>
                    </div>
                </HeaderLeft>

                {currentRole === 'Admin' && (
                    <AddNoticeBtn to="/Admin/addnotice">
                        <AddRoundedIcon sx={{ fontSize: 18 }} />
                        Post Notice
                    </AddNoticeBtn>
                )}
            </SectionTopRow>

            {loading ? (
                <StatusCard>
                    <CircularProgress size={34} sx={{ color: '#0EA5E9' }} />
                    <LoadingText>Loading school notices...</LoadingText>
                </StatusCard>
            ) : response || !Array.isArray(noticesList) || noticesList.length === 0 ? (
                <EmptyCard>
                    <EmptyIconWrap>
                        <CampaignRoundedIcon sx={{ fontSize: 30, color: '#F59E0B' }} />
                    </EmptyIconWrap>
                    <EmptyTextGroup>
                        <EmptyTitle>No Notices Yet</EmptyTitle>
                        <EmptyText>
                            Everything is quiet right now! Check back later for new school announcements.
                        </EmptyText>
                    </EmptyTextGroup>
                    {currentRole === 'Admin' && (
                        <EmptyActionBtn to="/Admin/addnotice">
                            Create First Notice
                        </EmptyActionBtn>
                    )}
                </EmptyCard>
            ) : (
                <TableViewTemplate columns={noticeColumns} rows={noticeRows} title="Latest Announcements" />
            )}
        </Container>
    );
};

export default SeeNotice;

const Container = styled.div`
  margin-top: 26px;
`;

const SectionTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const NoticeBadge = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #FEF3C7;
  border: 2px solid #FDE68A;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const Title = styled.h2`
  font-size: 1.35rem;
  color: #0F172A;
  margin: 0 0 2px 0;
`;

const Subtitle = styled.p`
  font-size: 0.9rem;
  color: #64748B;
  margin: 0;
  font-weight: 600;
`;

const AddNoticeBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 12px;
  background: #0EA5E9;
  color: #FFFFFF;
  font-weight: 800;
  font-size: 0.88rem;
  box-shadow: 0 4px 0 #0284C7;
  transition: transform 0.2s ease;
  &:hover {
    transform: translateY(-2px);
  }
`;

const StatusCard = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 28px 24px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 22px;
  box-shadow: 0 6px 0 #E2E8F0;
`;

const LoadingText = styled(Typography)`
  && {
    color: #64748B;
    font-weight: 700;
    font-size: 15px;
  }
`;

const EmptyCard = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  padding: 22px 24px;
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 22px;
  box-shadow: 0 6px 0 #E2E8F0, 0 12px 24px rgba(15, 23, 42, 0.04);
`;

const EmptyIconWrap = styled.div`
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: #FEF3C7;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const EmptyTextGroup = styled.div`
  flex: 1;
  min-width: 220px;
`;

const EmptyTitle = styled.h3`
  font-size: 1.15rem;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const EmptyText = styled.p`
  font-size: 0.92rem;
  color: #64748B;
  font-weight: 600;
  margin: 0;
  line-height: 1.5;
`;

const EmptyActionBtn = styled(Link)`
  padding: 10px 18px;
  border-radius: 14px;
  background: #FEF3C7;
  border: 2px solid #FCD34D;
  color: #92400E;
  font-weight: 800;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  &:hover {
    background: #FDE68A;
    transform: translateY(-2px);
  }
`;
