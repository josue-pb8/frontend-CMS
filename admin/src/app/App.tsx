import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { LoginPage } from '../features/login/LoginPage';
import { AuthProvider, useAuth } from '../shared/auth';
import { ToastProvider } from '../shared/ui';
import { createQueryClient } from './queryClient';
import { routes } from './routes';

const router = createBrowserRouter(routes);

function Session() {
  const { token } = useAuth();
  return token ? <RouterProvider router={router} /> : <LoginPage />;
}

export function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <Session />
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
