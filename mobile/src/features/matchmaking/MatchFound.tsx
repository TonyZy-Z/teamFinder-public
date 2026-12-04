import { useEffect, useState } from 'react';
import { Button, Text, View, StyleSheet } from 'react-native';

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
        <View style={styles.container}>
            <Text style={styles.heading}>Match found!</Text>
            <Text style={styles.countdown}>{secondsRemaining}s</Text>
            <Text style={styles.instruction}>
                {hasConfirmed
                    ? 'Waiting for your teammate...'
                    : 'Confirm before time runs out'
                }
            </Text>

            {secondsRemaining === 0 && (
                <Text>Waiting for the backend to update the match...</Text>
            )}

            {error !== '' &&(
                <Text accessibilityRole="alert">{error}</Text>
            )}
            {!hasConfirmed && (
                <Button
                    title={
                        isConfirming ? 'Joining...' : 'Join'
                    }
                    onPress={onJoin}
                    disabled={
                        isConfirming ||
                        !isConnected ||
                        secondsRemaining === 0
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    heading: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
    },
    container: {
        width: '100%',
        maxWidth: 360,
        padding: 20,
        gap: 12,
        marginVertical: 16,
        borderRadius: 12,
        backgroundColor: '#f0fdf4',
        alignItems:'center',
    },
    countdown: {
        fontSize: 40,
        fontWeight: '700',
        color: '#166534',
        textAlign: 'center',
    },
    instruction: {
        fontSize: 14,
        color: '#4b5563',
        textAlign: 'center'
    }
});