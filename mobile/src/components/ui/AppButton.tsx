import { Pressable, StyleSheet, Text } from 'react-native';
import { appTheme } from '@/constants/app-themes';

type AppButtonProps = {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    variant?: 'primary' | 'secondary';
};

export default function AppButton({
    title,
    onPress,
    disabled = false,
    variant = 'primary',
}: AppButtonProps) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                variant === 'secondary' && styles.secondary,
                pressed && (
                    variant === 'secondary'
                    ? styles.warningPressed
                    : styles.pressed
                ),
                disabled && styles.disabled,
            ]}
        >
            <Text
                style={[
                    styles.text,
                    variant === 'secondary' && styles.warningText,
                    disabled && styles.disabledText,
                ]}
            >
                {title}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        width: '100%',
        minHeight: 48,
        paddingVertical: appTheme.spacing.md,
        paddingHorizontal: appTheme.spacing.lg,
        borderRadius: appTheme.radius.button,
        backgroundColor: appTheme.colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pressed: {
        backgroundColor: appTheme.colors.accentPressed,
    },
    disabled: {
        backgroundColor: appTheme.colors.disabledBackground,
    },
    text: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.button,
        fontWeight: '600',
        textAlign: 'center',
        color: appTheme.colors.onAccent,
    },
    disabledText: {
        color: appTheme.colors.disabledText,
    },
    secondary: {
        backgroundColor: appTheme.colors.warning,
    },
    warningPressed: {
        backgroundColor: appTheme.colors.warningPressed,
    },
    warningText: {
        color: appTheme.colors.onWarning,
    },
});
