import React from 'react';
import styled from 'styled-components';

const ErrorPage = () => {
    return (
        <Container>
            <Content>
                <ErrorIcon>🧸</ErrorIcon>
                <Heading>Oops! Something went wrong</Heading>
                <Text>
                    Something bumped along the way! Let&apos;s refresh or head back and try again.
                </Text>
                <ActionButton onClick={() => window.location.reload()}>
                    Try Again
                </ActionButton>
                <BackButton onClick={() => window.history.back()}>
                    Go Back
                </BackButton>
            </Content>
        </Container>
    );
};

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFDF6 0%, #E0F2FE 100%);
  padding: 24px;
`;

const Content = styled.div`
  max-width: 520px;
  padding: 44px 32px;
  text-align: center;
  background: #FFFFFF;
  border-radius: 28px;
  border: 2px solid #E2E8F0;
  box-shadow: 0 10px 0 #E2E8F0, 0 20px 40px rgba(15, 23, 42, 0.08);
`;

const ErrorIcon = styled.div`
  font-size: 64px;
  margin-bottom: 16px;
`;

const Heading = styled.h1`
  margin-bottom: 12px;
  font-size: 2rem;
  color: #0F172A;
`;

const Text = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: #475569;
  font-weight: 600;
  margin-bottom: 28px;
`;

const ActionButton = styled.button`
  background: #0EA5E9;
  color: white;
  border: none;
  padding: 12px 26px;
  border-radius: 14px;
  font-family: 'Nunito', sans-serif;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  margin: 6px;
  box-shadow: 0 4px 0 #0284C7;
`;

const BackButton = styled.button`
  background: #F1F5F9;
  color: #334155;
  border: 2px solid #CBD5E1;
  padding: 10px 24px;
  border-radius: 14px;
  font-family: 'Nunito', sans-serif;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  margin: 6px;
`;

export default ErrorPage;
