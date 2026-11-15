import { ActivityIndicator, Button, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeScreen from '@/features/home/HomeScreen';
import { useAppSelector } from '@/store/hooks';

import LoginScreen from './LoginScreen';
import { useRestoreSession } from './use-restore-session';

// Choose the screen using shared authentication state
export default function AuthGate() {
    const status = useAppSelector((state) => state.auth.status)
    const { error, retry } = useRestoreSession();

    if (status === 'checking') {
        return (
            <SafeAreaView style={styles.container}>
                {error ? (
                    <>
                        <Text style={styles.message} accessibilityRole="alert">
                            {error}
                        </Text>
                        <Button title="Retry" onPress={retry} />
                    </>
                ) : (
                    <>
                        <ActivityIndicator size="large" />
                        <Text style={styles.message}>Checking your session...</Text>
                    </>
                )}
            </SafeAreaView>
        );
    }

    return status === 'signedIn' ? <HomeScreen /> : <LoginScreen />;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: "#ffffff",
    },
    message: {
        marginVertical: 16,
        textAlign: 'center',
        color: '#111827',
    },
});