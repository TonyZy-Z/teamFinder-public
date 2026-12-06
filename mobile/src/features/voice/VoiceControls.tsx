
import { useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import {
    useConnectionState,
    useLocalParticipant,
} from '@livekit/react-native';
import { ConnectionState } from 'livekit-client';
import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';


type VoiceControlsProps = {
    isLeaving: boolean;
};

// Display actual microphone state and allow the participant to mute or unmute.
export default function VoiceControls({
    isLeaving,
}: VoiceControlsProps) {
    const connectionState = useConnectionState();
    const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
    const [isUpdatingMicrophone, setIsUpdatingMicrophone] = useState(false);
    const [error, setError] = useState('');

    // Change the published microphone state through LiveKit.
    async function handleToggleMicrophone() {
        if (
            connectionState !== ConnectionState.Connected ||
            isUpdatingMicrophone ||
            isLeaving
        ) {
            return;
        }

        setError('');
        setIsUpdatingMicrophone(true);

        try {
            await localParticipant.setMicrophoneEnabled(
                !isMicrophoneEnabled,
            );
        } catch {
            setError('Unable to change the microphone. Check permissions.');
        } finally {
            setIsUpdatingMicrophone(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.status}>
                Microphone: {isMicrophoneEnabled ? 'On' : 'Off'}
            </Text>

            {error !== '' && (
                <Text style={styles.error} accessibilityRole="alert">{error}</Text>
            )}

            <AppButton
                title={
                    isUpdatingMicrophone
                        ? 'Updating microphone...'
                        : isMicrophoneEnabled
                          ? 'Mute'
                          : 'Unmute'
                }
                onPress={handleToggleMicrophone}
                disabled={
                    connectionState !== ConnectionState.Connected ||
                    isUpdatingMicrophone ||
                    isLeaving
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: appTheme.spacing.md,
        gap: appTheme.spacing.md,
        borderRadius: appTheme.radius.input,
        backgroundColor: appTheme.colors.input,
    },
    status: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        fontWeight: '600',
        textAlign: 'center',
        color: appTheme.colors.text,
    },
    error: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.error,
    },
});
