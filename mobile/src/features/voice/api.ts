import { API_BASE_URL, ApiError } from '@/lib/api';

// Describe the room connection credentials returned by the backend
export type VoiceAuthorization = {
    server_url: string;
    access_token: string;
};

// Request permission to join the authenticated user's ready-match voice room
export async function getVoiceAuthorization(
    accessToken: string,
): Promise<VoiceAuthorization>{
    const response = await fetch(`${API_BASE_URL}/voice/token`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    // Preserve errors such as an expired login or a match that is not ready
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to authorize voice accesss',
        );
    }

    return response.json();
}

// End the ready match for both participants and request backend voice cleanup.
export async function leaveMatch(
    accessToken: string,
    matchId: string,
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/matchmaking/matches/${encodeURIComponent(matchId)}/leave`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        },
    );

    // Preserve cleanup failures so the caller can display an error.
    if (!response.ok) {
        const message = await response.text();
        throw new ApiError(
            response.status,
            message.trim() || 'Unable to leave the match',
        );
    }

    // Success returns 204 with no JSON body.
}