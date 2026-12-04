import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../shared/api';

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // solo los fallos de red se arreglan reintentando
        retry: (count, error) => count < 1 && error instanceof ApiError && error.status === 0,
        refetchOnWindowFocus: false,
      },
    },
  });
