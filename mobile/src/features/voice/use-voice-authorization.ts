import { useEffect, useState } from 'react';
import { getAccessToken } from '@/features/auth/token-storage';
import {
    getVoiceAuthorization,
    type VoiceAuthorization,
} from './api';

// Load temporary LiveKit credentials for the authenticated user's ready match
export function useVoiceAuthorization() {
    const [authorization, setAuthorization] = useState<VoiceAuthorization | null>(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        async function loadAuthorization() {
            try{
                const accessToken = await getAccessToken();

                if (!active) {
                    return;
                }

                if (!accessToken) {
                    throw new Error('Please sign in again');
                }

                const result = await getVoiceAuthorization(accessToken);

                // Ignore credentials returned after this effect was clean up
                if (active) {
                    setAuthorization(result);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Unable to authorize voice access',
                    );
                }
            }
        }

        void loadAuthorization();

        return () => {
            active = false;
        };
    }, [attempt]);

    // Clear previous credentials and feedback before requesting authorization again
    function retry() {
        setAuthorization(null);
        setError('');
        setAttempt((previous) => previous + 1);
    }
    return { authorization, error, retry }
}