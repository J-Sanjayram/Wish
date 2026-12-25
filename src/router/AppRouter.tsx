import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ErrorBoundary from '../components/ErrorBoundary';
import InvitationCleanupService from '../components/InvitationCleanupService';
import AnimatedBackground from '../components/AnimatedBackground';
import CommandPalette from '../components/CommandPalette';

// Lazy loaded components
const MainApp = React.lazy(() => import('../components/MainApp'));
const MarriageInvitationPage = React.lazy(() => import('../components/MarriageInvitationPage'));
const MarriageInvitationDisplay = React.lazy(() => import('../components/MarriageInvitationDisplay'));
const RemoveBackgroundPage = React.lazy(() => import('../components/RemoveBackgroundPage'));
const PhotoResizerPage = React.lazy(() => import('../components/PhotoResizerPage'));
const DeleteHandler = React.lazy(() => import('../components/DeleteHandler'));
const DeleteMarriageHandler = React.lazy(() => import('../components/DeleteMarriageHandler'));

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Entering Unfoldly Studio…' }) => (
  <div className="min-h-screen relative flex items-center justify-center">
    <AnimatedBackground />
    <motion.div
      className="relative z-10 text-center studio-glass px-8 py-7 rounded-3xl"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-4">
        <motion.div
          className="w-6 h-6 border-2 border-white/25 border-t-white rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <p className="text-white/85 text-sm font-medium tracking-wide">{message}</p>
    </motion.div>
  </div>
);

const routes = [
  { path: '/', element: <MainApp key="home" /> },
  { path: '/tools/birthday-wishes', element: <MainApp key="birthday-wishes" defaultPage="birthday-wishes" /> },
  { path: '/tools/marriage-invitation', element: <MarriageInvitationPage key="marriage" /> },
  { path: '/tools/remove-background', element: <RemoveBackgroundPage key="background" /> },
  { path: '/tools/photo-resizer', element: <PhotoResizerPage key="photo-resizer" /> },
  { path: '/manage', element: <MainApp key="manage" defaultPage="manage" /> },
  { path: '/about', element: <MainApp key="about" defaultPage="about" /> },
  { path: '/contact', element: <MainApp key="contact" defaultPage="contact" /> },
  { path: '/privacy', element: <MainApp key="privacy" defaultPage="privacy" /> },
  { path: '/terms', element: <MainApp key="terms" defaultPage="terms" /> },
  { path: '/invitation/:id', element: <MarriageInvitationDisplay /> },
  { path: '/marriage-invitation/:id', element: <MarriageInvitationDisplay /> },
  { path: '/delete/:id', element: <DeleteHandler /> },
  { path: '/delete-marriage/:id', element: <DeleteMarriageHandler /> },
  // Redirect old routes
  { path: '/marriage-invitation', element: <Navigate to="/tools/marriage-invitation" replace /> },
  { path: '/remove-background', element: <Navigate to="/tools/remove-background" replace /> },
];

const AppRouter: React.FC = () => {
  return (
    <Router>
      <ErrorBoundary>
        <InvitationCleanupService />
        <CommandPalette />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {routes.map((route, index) => (
              <Route key={index} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Router>
  );
};

export default AppRouter;
