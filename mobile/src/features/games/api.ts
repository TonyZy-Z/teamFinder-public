import { API_BASE_URL, ApiError } from '@/lib/api';

export type Game = {
    id: string;
    name: string;
};

// Retrieve the supported games from the backend.
export async function getGames(): Promise<Game[]> {
    const response = await fetch(`${API_BASE_URL}/games`);

    if (!response.ok){
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to retrieve games',
        );
    }
    return response.json();
}