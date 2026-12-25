import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from './Navigation';
import AnimatedBackground from './AnimatedBackground';
import RemoveBackground from './RemoveBackground';
import Footer from './Footer';

const RemoveBackgroundPage: React.FC = () => {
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
      <Navigation onNavigate={handleNavigate} currentPage="remove-background" />
      <div className="relative z-10">
        <RemoveBackground />
        <Footer onNavigate={handleNavigate} />
      </div>
    </div>
  );
};

export default RemoveBackgroundPage;
