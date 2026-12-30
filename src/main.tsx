import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { AuthProvider } from './hooks/useAuth';
import { queryClient } from './libs/queryClient';
import { router } from './router';
import './styles/index.css';
import './styles/App.css';
import './styles/modules.css';
import './styles/tasks.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root element');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
    <Toaster position="bottom-right" theme="light" richColors closeButton />
  </StrictMode>,
);
