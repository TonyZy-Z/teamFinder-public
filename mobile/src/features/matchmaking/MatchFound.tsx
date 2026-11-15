import { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';

type MatchFoundProps = {
    deadline: number;
    isConfirming: boolean;
    hasConfirmed: boolean;
    isConnected: boolean;
    error: string;
    onJoin: () => void;
};

// Display the server's confirmation deadline and the user's Join controls
export default function MatchFound({
    deadline,
    isConfirming,
    hasConfirmed,
    isConnected,
    error,
    onJoin,
}: MatchFoundProps) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        // Recalculate from the clock so delayed timer ticks do not accumulate drift
        const interval = setInterval(() => {
            setNow(Date.now());
        }, 250);

        return () => {
            clearInterval(interval);
        };
    }, []);

    const secondsRemaining = Math.max(0, Math.ceil((deadline - now) / 1000),);
    
    return (
        <View>
            <Text>Match found!</Text>
            <Text>Time to join: {secondsRemaining}s</Text>

            {hasConfirmed && (
                <Text>Wait for your teammate to confirm...</Text>
            )}

            {secondsRemaining === 0 && (
                <Text>Waiting for the backend to update the match...</Text>
            )}

            {error !== '' &&(
                <Text accessibilityRole="alert">{error}</Text>
            )}

            <Button
                title={
                    hasConfirmed ? 'Joined' : isConfirming ? 'Joining' : 'Join'
                }
                onPress={onJoin}
                disabled={
                    hasConfirmed ||
                    isConfirming ||
                    !isConnected ||
                    secondsRemaining === 0
                }
            />
        </View>
    );
}