import { useEffect, useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';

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
                <Text style={styles.instruction}>Waiting for the backend to update the match...</Text>
            )}

            {error !== '' &&(
                <Text style={styles.error} accessibilityRole="alert">{error}</Text>
            )}
            {!hasConfirmed && (
                <AppButton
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
        fontFamily: appTheme.fontFamily,
        fontSize: 24,
        fontWeight: '700',
        color: appTheme.colors.text,
        textAlign: 'center',
    },
    container: {
        width: '100%',
        maxWidth: 360,
        padding: appTheme.spacing.md,
        gap: appTheme.spacing.md,
        marginVertical: appTheme.spacing.md,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        borderRadius: appTheme.radius.panel,
        backgroundColor: appTheme.colors.surface,
    },
    countdown: {
        fontFamily: appTheme.fontFamily,
        fontSize: 40,
        fontWeight: '700',
        color: appTheme.colors.accent,
        textAlign: 'center',
    },
    instruction: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.textMuted,
        textAlign: 'center',
    },
    error: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.error,
        textAlign: 'center',
    },
});