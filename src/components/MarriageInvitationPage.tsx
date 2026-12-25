import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import AnimatedBackground from './AnimatedBackground';
import MarriageInvitationFormNew from './MarriageInvitationFormNew';
import Footer from './Footer';

const MarriageInvitationPage: React.FC = () => {
  const navigate = useNavigate();

  const handleNavigate = (page: string) => {
    const map: Record<string, string> = {
      home: '/',
      'birthday-wishes': '/tools/birthday-wishes',
      'marriage-invitation': '/tools/marriage-invitation',
      'remove-background': '/tools/remove-background',
      'photo-resizer': '/tools/photo-resizer',
      manage: '/manage',
      about: '/about',
      contact: '/contact',
      privacy: '/privacy',
      terms: '/terms',
    };
    navigate(map[page] || '/');
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      <Navigation onNavigate={handleNavigate} currentPage="marriage-invitation" />
      <div className="relative z-10">
        <MarriageInvitationFormNew />
        <Footer onNavigate={handleNavigate} />
      </div>
    </div>
  );
};

export default MarriageInvitationPage;
