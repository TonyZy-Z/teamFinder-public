import { API_BASE_URL, ApiError } from '@/lib/api';

// Describe the backend states and the fields available in each state
export type MatchmakingState =
    | { status: 'idle' }
    | { status: 'searching'; game_id: string }
    | {
          status: 'pending' | 'ready';
          game_id: string;
          match_id: string;
          deadline: number;
      };

// Retrieve the authenticated user's current matchmaking state
export async function getMatchmakingStatus(
    accessToken: string,
): Promise<MatchmakingState> {
    const response = await fetch(`${API_BASE_URL}/matchmaking/status`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    // Preserve the HTTP status for callers handling authentication or API errors.
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to retrieve matchmaking status',
        );
    }
    return response.json();
}

// Enter matchmaking for the selected game and return the backend's current state
export async function joinMatchmakingQueue(
    accessToken: string,
    gameId: string,
): Promise<MatchmakingState> {
    const response = await fetch(`${API_BASE_URL}/matchmaking/queue`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({game_id: gameId}),
    });

    // Preserve the HTTP status and backend error message for the caller.
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to join matchmaking',
        );
    }
    return response.json();
}

// Cancel the authenticated user's search and retrieve their actual current state
export async function cancelMatchmakingQueue(
    accessToken: string,
): Promise<MatchmakingState> {
    const response = await fetch(`${API_BASE_URL}/matchmaking/queue`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    // Preserve the HTTP status and backend error message for the caller
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to cancel matchmaking',
        );
    }
    
    // DELETE return no JSON; fetch status because a match may have already formed.
    return getMatchmakingStatus(accessToken);
}

// Confirm the authenticated user's assigned match and return the current state
export async function confirmMatch(
    accessToken: string,
    matchId: string,
): Promise<MatchmakingState> {
    const response = await fetch(`${API_BASE_URL}/matchmaking/matches/${encodeURIComponent(matchId)}/confirm`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        },
    );

    // Preserve failures such as an expired deadline or invalid match assignement
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to confirm match',
        );
    }
    return response.json();
}