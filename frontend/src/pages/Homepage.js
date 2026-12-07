import React from 'react';
import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';

const Homepage = () => {
    return (
        <PageShell>
            <FloatingBlob style={{ top: -80, left: -80, background: '#FEF3C7', width: 280, height: 280 }} />
            <FloatingBlob style={{ top: 140, right: -90, background: '#E0F2FE', width: 320, height: 320, animationDelay: '1.5s' }} />
            <FloatingBlob style={{ bottom: 60, left: '12%', background: '#FFE4E6', width: 220, height: 220, animationDelay: '3s' }} />

            <TopBar>
                <BrandLink to="/">
                    <BrandBadge>
                        <SchoolRoundedIcon sx={{ fontSize: 26, color: '#fff' }} />
                    </BrandBadge>
                    <BrandTextGroup>
                        <BrandName>BrightSprout</BrandName>
                        <BrandTag>Kids School Portal</BrandTag>
                    </BrandTextGroup>
                </BrandLink>

                <NavActions>
                    <GhostNavLink to="/Adminregister">Create School</GhostNavLink>
                    <PrimaryPillLink to="/login">
                        Sign In <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
                    </PrimaryPillLink>
                </NavActions>
            </TopBar>

            <HeroContainer>
                <PillBanner>
                    <StarRoundedIcon sx={{ fontSize: 18, color: '#F59E0B' }} />
                    <span>A Cheerful Place to Learn, Teach &amp; Grow Together!</span>
                </PillBanner>

                <HeroHeading>
                    Welcome to Your <HighlightSky>Playful</HighlightSky> Digital{' '}
                    <HighlightCoral>Campus</HighlightCoral>
                </HeroHeading>

                <HeroLead>
                    One friendly portal for curious students, dedicated teachers, and school
                    administrators—making attendance, classes, grades, and school notices effortless.
                </HeroLead>

                <HeroButtons>
                    <HeroPrimaryBtn to="/login">
                        <RocketLaunchRoundedIcon sx={{ fontSize: 20 }} />
                        Enter School Portal
                    </HeroPrimaryBtn>
                    <HeroSecondaryBtn to="/Adminregister">
                        <MenuBookRoundedIcon sx={{ fontSize: 20 }} />
                        Register a School
                    </HeroSecondaryBtn>
                </HeroButtons>
            </HeroContainer>

            <CardsSection>
                <SectionHeader>
                    <SectionTitle>Made for Everyone at School</SectionTitle>
                    <SectionSubtitle>Sign in with one unified login and jump straight to your personalized space</SectionSubtitle>
                </SectionHeader>

                <RoleCardsGrid>
                    <RoleFeatureCard to="/Studentlogin" accent="#0EA5E9" soft="#E0F2FE">
                        <CardIconBox bg="#0EA5E9">
                            <SchoolRoundedIcon sx={{ fontSize: 32, color: '#fff' }} />
                        </CardIconBox>
                        <CardBadge bg="#E0F2FE" color="#0284C7">For Learners</CardBadge>
                        <CardHeading>Student Corner</CardHeading>
                        <CardCopy>
                            Check daily attendance, explore subjects, celebrate exam scores, and send notes to school.
                        </CardCopy>
                        <CardAction color="#0284C7">
                            Student Login <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
                        </CardAction>
                    </RoleFeatureCard>

                    <RoleFeatureCard to="/Teacherlogin" accent="#10B981" soft="#D1FAE5">
                        <CardIconBox bg="#10B981">
                            <AutoStoriesRoundedIcon sx={{ fontSize: 32, color: '#fff' }} />
                        </CardIconBox>
                        <CardBadge bg="#D1FAE5" color="#059669">For Educators</CardBadge>
                        <CardHeading>Teacher Hub</CardHeading>
                        <CardCopy>
                            Take class attendance, update student marks, view class rosters, and stay in sync.
                        </CardCopy>
                        <CardAction color="#059669">
                            Teacher Login <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
                        </CardAction>
                    </RoleFeatureCard>

                    <RoleFeatureCard to="/Adminlogin" accent="#4F46E5" soft="#EEF2FF">
                        <CardIconBox bg="#4F46E5">
                            <AdminPanelSettingsRoundedIcon sx={{ fontSize: 32, color: '#fff' }} />
                        </CardIconBox>
                        <CardBadge bg="#EEF2FF" color="#4338CA">For School Leaders</CardBadge>
                        <CardHeading>Admin Control</CardHeading>
                        <CardCopy>
                            Organize classes, subjects, teachers, students, and school-wide notices from one board.
                        </CardCopy>
                        <CardAction color="#4338CA">
                            Admin Login <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
                        </CardAction>
                    </RoleFeatureCard>
                </RoleCardsGrid>
            </CardsSection>

            <FunBanner>
                <FunIconWrap>
                    <EmojiEventsRoundedIcon sx={{ fontSize: 34, color: '#D97706' }} />
                </FunIconWrap>
                <div>
                    <FunTitle>Every school day made brighter</FunTitle>
                    <FunText>Real-time attendance tracking, instant school notices, and clean academic reports in one safe space.</FunText>
                </div>
            </FunBanner>

            <Footer>
                <FooterTag>BrightSprout Academy • Learn. Play. Shine.</FooterTag>
                <FooterCopy>&copy; {new Date().getFullYear()} School Management Portal. All rights reserved.</FooterCopy>
            </Footer>
        </PageShell>
    );
};

export default Homepage;

const bob = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-14px); }
`;

const PageShell = styled.div`
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFDF6 0%, #F0F9FF 55%, #FFFDF6 100%);
  position: relative;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const FloatingBlob = styled.div`
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
  opacity: 0.75;
  pointer-events: none;
  animation: ${bob} 6s ease-in-out infinite;
  z-index: 0;
`;

const TopBar = styled.header`
  width: 100%;
  max-width: 1180px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 2;
`;

const BrandLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const BrandBadge = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 0 #1D4ED8, 0 10px 20px rgba(37, 99, 235, 0.22);
`;

const BrandTextGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const BrandName = styled.span`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.4rem;
  font-weight: 700;
  color: #1E293B;
  line-height: 1.1;
`;

const BrandTag = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  color: #0284C7;
  letter-spacing: 0.4px;
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const GhostNavLink = styled(Link)`
  padding: 10px 18px;
  border-radius: 14px;
  font-weight: 800;
  font-size: 0.95rem;
  color: #334155;
  background: rgba(255, 255, 255, 0.85);
  border: 2px solid #E2E8F0;
  transition: all 0.2s ease;
  &:hover {
    border-color: #0EA5E9;
    color: #0284C7;
    transform: translateY(-2px);
  }
  @media (max-width: 520px) {
    display: none;
  }
`;

const PrimaryPillLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 14px;
  font-weight: 800;
  font-size: 0.95rem;
  color: #FFFFFF;
  background: linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%);
  box-shadow: 0 4px 0 #0369A1, 0 8px 18px rgba(14, 165, 233, 0.25);
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 0 #0369A1, 0 12px 24px rgba(14, 165, 233, 0.32);
  }
`;

const HeroContainer = styled.section`
  width: 100%;
  max-width: 880px;
  padding: 36px 24px 20px;
  text-align: center;
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const PillBanner = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border-radius: 999px;
  background: #FEF3C7;
  border: 2px solid #FDE68A;
  color: #92400E;
  font-weight: 800;
  font-size: 0.9rem;
  margin-bottom: 22px;
`;

const HeroHeading = styled.h1`
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  font-weight: 700;
  color: #0F172A;
  line-height: 1.15;
  margin-bottom: 18px;
`;

const HighlightSky = styled.span`
  color: #0284C7;
  background: #E0F2FE;
  padding: 2px 14px;
  border-radius: 18px;
  display: inline-block;
`;

const HighlightCoral = styled.span`
  color: #E11D48;
  background: #FFE4E6;
  padding: 2px 14px;
  border-radius: 18px;
  display: inline-block;
`;

const HeroLead = styled.p`
  font-size: 1.15rem;
  line-height: 1.7;
  color: #475569;
  max-width: 650px;
  margin-bottom: 30px;
  font-weight: 600;
`;

const HeroButtons = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
`;

const HeroPrimaryBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  border-radius: 18px;
  background: linear-gradient(135deg, #FF6B6B 0%, #F43F5E 100%);
  color: #FFFFFF;
  font-weight: 800;
  font-size: 1.08rem;
  box-shadow: 0 5px 0 #BE123C, 0 12px 24px rgba(244, 63, 94, 0.28);
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 7px 0 #BE123C, 0 16px 28px rgba(244, 63, 94, 0.34);
  }
`;

const HeroSecondaryBtn = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  border-radius: 18px;
  background: #FFFFFF;
  color: #1E293B;
  font-weight: 800;
  font-size: 1.05rem;
  border: 2px solid #CBD5E1;
  box-shadow: 0 5px 0 #CBD5E1;
  transition: all 0.2s ease;
  &:hover {
    border-color: #0EA5E9;
    color: #0284C7;
    transform: translateY(-2px);
  }
`;

const CardsSection = styled.section`
  width: 100%;
  max-width: 1120px;
  padding: 36px 24px 24px;
  position: relative;
  z-index: 2;
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 28px;
`;

const SectionTitle = styled.h2`
  font-size: 1.9rem;
  color: #1E293B;
  margin-bottom: 6px;
`;

const SectionSubtitle = styled.p`
  color: #64748B;
  font-size: 1.02rem;
  font-weight: 600;
`;

const RoleCardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 24px;
`;

const RoleFeatureCard = styled(Link)`
  background: #FFFFFF;
  border: 2px solid #E2E8F0;
  border-radius: 26px;
  padding: 28px 26px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-shadow: 0 8px 0 #E2E8F0, 0 14px 28px rgba(15, 23, 42, 0.05);
  transition: all 0.22s ease;
  &:hover {
    transform: translateY(-5px);
    border-color: ${({ accent }) => accent};
    box-shadow: 0 10px 0 ${({ soft }) => soft}, 0 20px 36px rgba(15, 23, 42, 0.09);
  }
`;

const CardIconBox = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 18px;
  background: ${({ bg }) => bg};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.14);
`;

const CardBadge = styled.span`
  font-size: 0.78rem;
  font-weight: 800;
  padding: 4px 12px;
  border-radius: 999px;
  background: ${({ bg }) => bg};
  color: ${({ color }) => color};
  margin-bottom: 10px;
`;

const CardHeading = styled.h3`
  font-size: 1.4rem;
  color: #1E293B;
  margin-bottom: 8px;
`;

const CardCopy = styled.p`
  color: #475569;
  font-size: 0.98rem;
  line-height: 1.6;
  margin-bottom: 18px;
  flex-grow: 1;
  font-weight: 600;
`;

const CardAction = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 800;
  font-size: 0.95rem;
  color: ${({ color }) => color};
`;

const FunBanner = styled.div`
  width: calc(100% - 48px);
  max-width: 900px;
  margin: 22px auto 36px;
  padding: 22px 28px;
  border-radius: 24px;
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  border: 2px solid #FCD34D;
  display: flex;
  align-items: center;
  gap: 18px;
  position: relative;
  z-index: 2;
  @media (max-width: 600px) {
    flex-direction: column;
    text-align: center;
  }
`;

const FunIconWrap = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 10px rgba(217, 119, 6, 0.16);
`;

const FunTitle = styled.h4`
  font-size: 1.2rem;
  color: #78350F;
  margin-bottom: 4px;
`;

const FunText = styled.p`
  color: #92400E;
  font-weight: 600;
  font-size: 0.96rem;
`;

const Footer = styled.footer`
  width: 100%;
  margin-top: auto;
  padding: 22px 24px;
  text-align: center;
  background: rgba(255, 255, 255, 0.85);
  border-top: 2px solid #E2E8F0;
  position: relative;
  z-index: 2;
`;

const FooterTag = styled.p`
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.05rem;
  font-weight: 600;
  color: #0284C7;
  margin-bottom: 4px;
`;

const FooterCopy = styled.p`
  font-size: 0.85rem;
  color: #64748B;
  font-weight: 600;
`;
