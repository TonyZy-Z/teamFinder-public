import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { signedIn, signedOut } from './auth-slice';
import { restoreSession } from './session';

export function useRestoreSession() {
    const dispatch = useAppDispatch();
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        async function checkSession() {
            try {
                const user = await restoreSession();

                // Ignore the result if this effect has already been cleaned up
                if (!active) {
                    return;
                }

                dispatch(user ? signedIn(user) : signedOut());
            } catch {
                if (active) {
                    setError('Unable to verify your session, Please try again');
                }
            }
        }

        void checkSession();

        return () => {
            active = false;
        };
    }, [dispatch, attempt]);

    function retry() {
        setError('');
        setAttempt((previous) => previous + 1);
    }
    return { error, retry };
}