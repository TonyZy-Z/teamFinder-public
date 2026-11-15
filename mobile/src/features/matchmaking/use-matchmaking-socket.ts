import { useEffect, useState } from 'react';
import { getAccessToken } from '@/features/auth/token-storage';
import { useAppDispatch } from '@/store/hooks';
import { parseMatchmakingEvent } from './events';
import { createMatchmakingSocket } from './socket';
import { matchmakingStateReceived } from './matchmaking-slice';

// Mange the authenticated notification connection and shared matchmaking updates
export function useMatchmakingSocket() {
    const dispatch = useAppDispatch();
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        let socket: WebSocket | null = null;

        async function connect() {
            try {
                const accessToken = await getAccessToken();

                // Avoid opening a connection after this effect was cleaned up
                if (!active) {
                    return;
                }
                if (!accessToken) {
                    throw new Error('Please sign in');
                }

                const connection = createMatchmakingSocket(accessToken);
                socket = connection;

                connection.onmessage = (message) => {
                    if (!active) {
                        return;
                    }

                    try {
                        if (typeof message.data !== 'string') {
                            throw new Error('Expected a text notification');
                        }

                        const event = parseMatchmakingEvent(message.data);

                        if (event.type === 'matchmaking.updated') {
                            dispatch(matchmakingStateReceived(event.state));
                            // Wait for backend state before enabling matchmaking
                            setIsConnected(true);
                            setError('');
                        }
                    } catch {
                        setIsConnected(false);
                        setError('Received an invalid matchmaking notification');
                        connection.close();
                    }
                };

                connection.onerror = () => {
                    if(active) {
                        setIsConnected(false);
                        setError('Unable to maintain live matchmaking updates');
                    }
                };

                connection.onclose = () => {
                    if (active) {
                        setIsConnected(false);
                        setError((previous) => previous || 'Live matchmaking updates disconnected',);
                    }
                };

            } catch (error) {
                if (active) {
                    setIsConnected(false);
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Unable to connect to matchmaking updates',
                    );
                }
            }
        }

        void connect();

        return () => {
            // Ignore late callbacks and close this effect's connection
            active = false;
            socket?.close();
        };
    }, [dispatch, attempt]);

    // Reset connection feedback and trigger a fresh connection attempt.
    function retry() {
        setIsConnected(false);
        setError('');
        setAttempt((previous) => previous + 1);
    }

    return { isConnected, error, retry };
}
