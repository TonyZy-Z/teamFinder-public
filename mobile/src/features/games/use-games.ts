import { useQuery } from '@tanstack/react-query';
import { getGames } from './api';

export function useGames() {
    return useQuery({
        queryKey: ['games'],
        queryFn: getGames,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });
}