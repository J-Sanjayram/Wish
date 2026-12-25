import React from 'react';
import { render, screen } from '@testing-library/react';
import { StudioProvider } from './context/StudioContext';
import { ToastProvider } from './context/ToastContext';
import UnfoldlyLogo from './components/UnfoldlyLogo';

test('renders Unfoldly providers and logo without crashing', () => {
  render(
    <StudioProvider>
      <ToastProvider>
        <div data-testid="studio-root">
          <UnfoldlyLogo />
        </div>
      </ToastProvider>
    </StudioProvider>
  );
  expect(screen.getByTestId('studio-root')).toBeInTheDocument();
});
