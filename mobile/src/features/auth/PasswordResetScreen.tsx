import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { 
    requestPasswordReset,
    verifyPasswordResetCode,
    completePasswordReset,
} from './api';

export default function PasswordResetScreen() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [challengeId, setChallengeId] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [resetToken, setResetToken] = useState<string | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isComplete, setIsComplete] = useState(false);

    async function handleRequestCode() {
        if (isSubmitting) {
            return;
        }

        setError('');

        const normalizedEmail = email.trim();

        if (normalizedEmail === '') {
            setError('Please enter your email address');
            return;
        }

        setIsSubmitting(true);

        try {
            const result = await requestPasswordReset(normalizedEmail);
            setChallengeId(result.challenge_id);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to request a reset code',
            );
        } finally {
            setIsSubmitting(false);
        }

    }

    async function handleVerifyCode() {
        if (isSubmitting || challengeId === null || resetToken !== null) {
            return;
        }
        setError("");

        const normalizedCode = code.trim();

        if (!/^[0-9]{6}$/.test(normalizedCode)) {
            setError('Please enter the six-digit code');
            return;
        }

        setIsSubmitting(true);

        try {
            const result = await verifyPasswordResetCode(
                challengeId,
                normalizedCode,
            );
            setResetToken(result.reset_token);
            setCode('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to verify reset code',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleCompleteReset() {
        if (isSubmitting || resetToken === null || isComplete) {
            return;
        }

        setError('');

        const passwordLength = Array.from(newPassword).length;

        if (passwordLength < 8 || passwordLength > 14) {
            setError('Password must be 8-14 characters');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setIsSubmitting(true);

        try {
            await completePasswordReset(resetToken, newPassword);

            setNewPassword('');
            setConfirmPassword('');
            setResetToken(null);
            setIsComplete(true);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to reset password',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    // Separate success view of passwordreset completion from user input stage
    if (isComplete) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.title}>Password updated</Text>
                <Text>You can now sign in with your new password.</Text>

                <Button
                    title="Back to sign in"
                    onPress={() => router.dismissTo('/')}
                />

            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Reset your password</Text>

            {challengeId === null ? (
                <>
                    <Text>Enter your account email to request a reset code.</Text>

                    <TextInput
                        style={styles.input}
                        accessibilityLabel="Email address"
                        placeholder="Email address"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        editable={!isSubmitting}
                    />
                </>
            ) : (
                <Text>Resetting password for {email.trim()}</Text>
            )}

            {error !== '' && (
                <Text accessibilityRole="alert">{error}</Text>
            )}

            {challengeId === null ? (
                <Button
                    title={isSubmitting ? 'Sending code...' : 'Send reset code'}
                    onPress={handleRequestCode}
                    disabled={isSubmitting}
                />
            ) : resetToken === null ? (
                <>
                    <Text>
                        If an account exists for this email, a reset code will be sent.
                    </Text>

                    <TextInput
                        style={styles.input}
                        accessibilityLabel="Reset code"
                        placeholder="Six-digit code"
                        value={code}
                        onChangeText={setCode}
                        keyboardType="number-pad"
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={6}
                        editable={!isSubmitting}
                    />

                    <Button
                        title={isSubmitting ? 'Verifying...' : 'Verify code'}
                        onPress={handleVerifyCode}
                        disabled={isSubmitting}
                    />
                </>
            ) : (
                <>
                    <Text>Choose a new password with 8-14 characters</Text>
                    <TextInput
                        style={styles.input}
                        accessibilityLabel="New password"
                        placeholder="New password"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="new-password"
                        editable={!isSubmitting}
                    />
                    <TextInput
                        style={styles.input}
                        accessibilityLabel="Confirm new password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!isSubmitting}
                    />

                    <Button
                        title={isSubmitting ? 'Updating password...' : 'Update password'}
                        onPress={handleCompleteReset}
                        disabled={isSubmitting}
                    />

                </>
            )}

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 52,
        gap: 16,
        backgroundColor: '#ffffff',
    },
    title: {
        fontSize: 28,
        fontWeight: '600',
        color: '#111827',
    },
    input: {
        borderWidth: 1,
        borderColor: '#9ca3af',
        borderRadius: 8,
        padding: 14,
        color: '#111827',
        backgroundColor: '#ffffff',
    },
});

