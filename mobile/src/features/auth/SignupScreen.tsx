import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { signup } from './api';
import { router } from 'expo-router';
import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';


export default function SignupScreen(){
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState('');

    // Required fields check
    async function handleCreateAccount(){
        // Prevent another submission after success by updating the handler
        if (isSubmitting || success !== '') {
            return;
        }

        setError('');

        if (
            username.trim() === '' ||
            email.trim() === '' ||
            password === ''
        ) {
            setError('Please enter your username, email, and password');
            return;
        }

        // Backend requires usernames to contain 3-30 Unicode characters after trimming
        const usernameLength = Array.from(username.trim()).length

        if (usernameLength < 3 || usernameLength > 30) {
            setError('Username must be 3-30 characters');
            return;
        }

        // Similar validation on password as well
        const passwordLength = Array.from(password).length;

        if (passwordLength < 8 || passwordLength > 14)
        {
            setError('Password must be 8-14 characters');
            return;
        }

        // Connect the backend request and display its result
        setIsSubmitting(true);

        try{
            await signup({
                username: username.trim(),
                email: email.trim(),
                password,
            });

            setPassword('');
            setSuccess('Account created. Go back to sign in')
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to create account',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    // Show a separate success view upon account creation succeed
    if (success !== '') {
        return(
            <SafeAreaView style={styles.successContainer}>
                <Text style={[styles.title, styles.successTitle]}>Account created</Text>
                <Text style={styles.successDescription}>Sign in to find a teammate</Text>
                <AppButton
                    title="Sign in"
                    onPress={() => router.dismissTo('/')}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Create your account</Text>

            <Text style={styles.label}>Username</Text>
            <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="Choose a username"
                placeholderTextColor={appTheme.colors.textMuted}
                accessibilityLabel="username"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                editable={!isSubmitting}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={appTheme.colors.textMuted}
                accessibilityLabel="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                editable={!isSubmitting}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor={appTheme.colors.textMuted}
                accessibilityLabel="Password"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                autoComplete="new-password"
                editable={!isSubmitting}
            />
            <Text style={styles.hint}>Use 8-14 characters.</Text>

            {error !== '' && (
                <Text style={styles.error} accessibilityRole="alert">
                    {error}
                </Text>
            )}

            <View style={styles.buttonContainer}>
                <AppButton
                    title={isSubmitting ? 'Creating account...' : 'Create account'}
                    onPress={handleCreateAccount}
                    disabled={isSubmitting || success !== ''}
                />
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: appTheme.spacing.lg,
        justifyContent:'center',
        paddingBottom: appTheme.spacing.lg,
    },
    title: {
        fontFamily: appTheme.fontFamily,
        fontSize: 28,
        fontWeight: '700',
        color: appTheme.colors.text,
    },
    label: {
        fontFamily: appTheme.fontFamily,
        marginTop: 24,
        marginBottom: 8,
        fontSize: 14,
        fontWeight: '600',
        color: appTheme.colors.text,
    },
    input: {
        fontFamily: appTheme.fontFamily,
        padding: 14,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        borderRadius: 8,
        fontSize: 16,
        color: appTheme.colors.text,
        backgroundColor: appTheme.colors.input,
    },
    hint: {
        fontFamily: appTheme.fontFamily,
        marginTop: appTheme.spacing.sm,
        color: appTheme.colors.textMuted,
    },
    error: {
        fontFamily: appTheme.fontFamily,
        marginTop: 16,
        fontSize: 14,
        color: appTheme.colors.error,
    },
    successContainer: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        gap: 16,
        backgroundColor: appTheme.colors.background,
    },
    successTitle: {
        textAlign: 'center',
    },
    successDescription: {
        fontFamily: appTheme.fontFamily,
        fontSize: 16,
        lineHeight: 24,
        color: appTheme.colors.textMuted,
        textAlign: 'center'
    },
    buttonContainer: {
        alignSelf: 'center',
        width: '100%',
        maxWidth: 360,
        marginTop: 20,
    },
});
