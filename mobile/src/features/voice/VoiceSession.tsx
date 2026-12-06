import { useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { LiveKitRoom } from '@livekit/react-native';
import { getAccessToken } from '@/features/auth/token-storage';
import { leaveMatch } from './api';
import VoiceControls from './VoiceControls';
import { useVoiceAuthorization } from './use-voice-authorization';
import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';

type VoiceSessionProps = {
    matchId: string;
};

// Load room credentials and connect the ready-match participant to voice.
export default function VoiceSession({
    matchId,
}: VoiceSessionProps) {
    const { authorization, error, retry } = useVoiceAuthorization();
    const [roomError, setRoomError] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);
    const [leaveError, setLeaveError] = useState('');

    // Ask the backend to end the match and close voice for both participants.
    async function handleLeave() {
        if (isLeaving) {
            return;
        }

        setLeaveError('');
        setIsLeaving(true);

        try {
            const accessToken = await getAccessToken();

            if (!accessToken) {
                throw new Error('Please sign in again.');
            }

            await leaveMatch(accessToken, matchId);

            // The backend's WebSocket update removes this ready-match component.
        } catch (error) {
            setLeaveError(
                error instanceof Error
                    ? error.message
                    : 'Unable to leave the match',
            );
        } finally {
            setIsLeaving(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Voice session</Text>
            {error !== '' ? (
                <View>
                    <Text style={styles.error} accessibilityRole="alert">{error}</Text>
                    <AppButton
                        title="Retry voice authorization"
                        onPress={retry}
                        disabled={isLeaving}
                    />
                </View>
            ) : authorization === null ? (
                <Text style={styles.status}>Authorizing voice access...</Text>
            ) : (
                <LiveKitRoom
                    serverUrl={authorization.server_url}
                    token={authorization.access_token}
                    connect={true}
                    audio={true}
                    video={false}
                    onConnected={() => {
                        setIsConnected(true);
                        setRoomError('');
                    }}
                    onDisconnected={() => {
                        setIsConnected(false);
                        setRoomError('Voice connection disconnected.');
                    }}
                    onError={() => {
                        setRoomError('Unable to connect to the voice room.');
                    }}
                    onMediaDeviceFailure={() => {
                        setRoomError(
                            'Unable to access the microphone. Check microphone permissions.',
                        );
                    }}
                >
                    <View style={styles.roomContent}>
                        <Text style={styles.status}>
                            {isConnected
                                ? 'Connected to voice.'
                                : 'Connecting to voice...'}
                        </Text>

                        {roomError !== '' && (
                            <Text style={styles.error} accessibilityRole="alert">{roomError}</Text>
                        )}

                        <VoiceControls isLeaving={isLeaving} />
                    </View>
                </LiveKitRoom>
            )}

            {/* Keep backend Leave available even when the room cannot connect. */}
            <View style={styles.leaveSection}>
                {leaveError !== '' && (
                    <Text style={styles.error} accessibilityRole="alert">{leaveError}</Text>
                )}

                <AppButton
                    title={isLeaving ? 'Leaving...' : 'Leave session'}
                    onPress={handleLeave}
                    disabled={isLeaving}
                />
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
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
    heading: {
        fontFamily: appTheme.fontFamily,
        fontSize: 24,
        fontWeight: '700',
        color: appTheme.colors.text,
        textAlign: 'center',
    },
    roomContent: {
        gap: appTheme.spacing.md,
    },
    status: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        color: appTheme.colors.textMuted,
        textAlign: 'center',
    },
    error: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.error,
    },
    leaveSection: {
        paddingTop: appTheme.spacing.md,
        gap: appTheme.spacing.md,
        borderTopWidth: 1,
        borderTopColor: appTheme.colors.border,
    },
});
