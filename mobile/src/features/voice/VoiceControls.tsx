
import { useState } from 'react';
import { Button, Text, View } from 'react-native';
import {
    useConnectionState,
    useLocalParticipant,
} from '@livekit/react-native';
import { ConnectionState } from 'livekit-client';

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
        <View>
            <Text>
                Microphone: {isMicrophoneEnabled ? 'On' : 'Off'}
            </Text>

            {error !== '' && (
                <Text accessibilityRole="alert">{error}</Text>
            )}

            <Button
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