import { QueryClient } from '@tanstack/react-query';

// Share one query cache across the running app
export const queryClient = new QueryClient();