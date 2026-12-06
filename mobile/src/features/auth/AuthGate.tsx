import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeScreen from '@/features/home/HomeScreen';
import { useAppSelector } from '@/store/hooks';

import LoginScreen from './LoginScreen';
import { useRestoreSession } from './use-restore-session';

import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';

// Choose the screen using shared authentication state
export default function AuthGate() {
    const status = useAppSelector((state) => state.auth.status)
    const { error, retry } = useRestoreSession();

    if (status === 'checking') {
        return (
            <SafeAreaView style={styles.container}>
                {error ? (
                    <>
                        <Text style={[styles.message, styles.error]} accessibilityRole="alert">
                            {error}
                        </Text>
                        <AppButton title="Retry" onPress={retry} />
                    </>
                ) : (
                    <>
                        <ActivityIndicator size="large" color={appTheme.colors.accent}/>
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
        padding: appTheme.spacing.lg,
        backgroundColor: appTheme.colors.background,
    },
    message: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        marginVertical: 16,
        textAlign: 'center',
        color: appTheme.colors.textMuted,
    },
    error: {
        color: appTheme.colors.error,
    },
});