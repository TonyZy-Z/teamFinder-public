import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { login } from './api';
import { saveAccessToken } from './token-storage'
import { getCurrentUser } from './session'
import { useAppDispatch } from '@/store/hooks'
import { signedIn } from './auth-slice'
import { Link } from 'expo-router';
import { appTheme } from '@/constants/app-themes';
import AppButton from '@/components/ui/AppButton';

// Display Login screen
export default function LoginScreen() {
  const dispatch = useAppDispatch();
  // Remember what the user types
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  // Verify crednetials through the backend and save its token to device-backed storage
  async function handleSignIn() {
    if (isSubmitting) {
      return;
    }

    setError('');
    setSuccess('');

    if (email.trim() === '' || password === '') {
      setError('Please enter your email and password.');
      return;
    }

    setIsSubmitting(true)

    try {
      const result = await login(email.trim(), password);
      await saveAccessToken(result.access_token);

      const user = await getCurrentUser();

      // Share the backend-verified user with the rest of the app
      dispatch(signedIn(user));

      setPassword('');
      setSuccess(`Signed in as ${user.username}.`)
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Unable to sign in',
      );
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TeamFinder</Text>
      <Text style={styles.description}>
        Find a teammate. Play together. Talk together.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={appTheme.colors.textMuted}
        accessibilityLabel="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        editable={!isSubmitting}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={appTheme.colors.textMuted}
        accessibilityLabel="Password"
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        autoComplete="current-password"
        editable={!isSubmitting}
      />

      {error !== '' && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}

      {success !== '' && (
        <Text style={styles.description}>{success}</Text>
      )}

      <View style={styles.buttonContainer}>
        <AppButton
          title={isSubmitting ? 'Signing in...' : 'Sign in'}
          onPress={handleSignIn}
          disabled={isSubmitting}
        />
      </View>

      <Link href="/signup" asChild>
        <Pressable
          accessibilityRole="link"
          disabled={isSubmitting}
        >
          <Text style={styles.signupLink}>Create an account</Text>
        </Pressable>
      </Link>

      <Link href="/password-reset" asChild>
        <Pressable
          accessibilityRole="link"
          disabled={isSubmitting}
        >
          <Text style={styles.signupLink}>Forgot password?</Text>
        </Pressable>
      </Link>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: appTheme.colors.background,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    fontFamily: appTheme.fontFamily,
    color: appTheme.colors.text,
  },
  description: {
    marginTop: 12,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: appTheme.fontFamily,
    color: appTheme.colors.textMuted,
  },
  input: {
    width: '100%',
    maxWidth: 360,
    marginTop: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    borderRadius: 8,
    fontSize: 16,
    fontFamily: appTheme.fontFamily,
    color: appTheme.colors.text,
    backgroundColor: appTheme.colors.input,
  },
  error: {
    marginTop: 12,
    color: appTheme.colors.error,
    fontFamily: appTheme.fontFamily,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 360,
    marginTop: 20,
},
  signupLink: {
    marginTop: 20,
    fontSize: 16,
    fontFamily: appTheme.fontFamily,
    color: appTheme.colors.accent,
    textAlign: 'center',
  },
});
