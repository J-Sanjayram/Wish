import React from 'react';
import AppRouter from './router/AppRouter';
import { StudioProvider } from './context/StudioContext';
import { ToastProvider } from './context/ToastContext';

const App: React.FC = () => {
  return (
    <StudioProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </StudioProvider>
  );
};

export default App;
