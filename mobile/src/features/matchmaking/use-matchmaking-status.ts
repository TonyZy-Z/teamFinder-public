import { useEffect, useState } from 'react';
import { getAccessToken } from '@/features/auth/token-storage';
import { useAppDispatch } from '@/store/hooks';
import { getMatchmakingStatus } from './api';
import { matchmakingStateReceived } from './matchmaking-slice';

// Load backend matchmaking state and expose loading, error, and retry controls.
export function useMatchmakingStatus() {
    const dispatch = useAppDispatch();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        async function loadStatus() {
            setIsLoading(true);
            setError('');

            try {
                const accessToken = await getAccessToken();

                if (!accessToken) {
                    throw new Error("Please sign in again");
                }

                const current = await getMatchmakingStatus(accessToken);

                // Ignore results after this effect has been cleaned up
                if (active) {
                    dispatch(matchmakingStateReceived(current));
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message : 'Unable to load matchmaking status',
                    );
                }
            } finally {
                if (active) {
                    setIsLoading(false)
                }
            }
        }

        void loadStatus();

        return () => {
            active = false;
        };
    }, [dispatch, attempt]);

    // Changing attempt reruns the effect after a failed request
    function retry() {
        setAttempt((previous) => previous + 1);
    }

    return { isLoading, error, retry };
}