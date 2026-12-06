import { Text, View, StyleSheet } from 'react-native';
import AppButton from '@/components/ui/AppButton';
import { appTheme } from '@/constants/app-themes';

type SearchingPanelProps = {
    gameName: string;
    isCanceling: boolean;
    disabled: boolean;
    error: string;
    onCancel: () => void;
};

export default function SearchingPanel({
    gameName,
    isCanceling,
    disabled,
    error,
    onCancel,
}: SearchingPanelProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.heading}>
                Finding your teammate...
            </Text>
            <Text style={styles.description}>{gameName}</Text>
            {error !== '' && (
                <Text style={styles.error} accessibilityRole='alert'>{error}</Text>
            )}
            <AppButton
                title={isCanceling ? 'Canceling...' : 'Cancel Search'}
                onPress={onCancel}
                disabled={disabled || isCanceling}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        maxWidth: 360,
        padding: appTheme.spacing.md,
        marginVertical: appTheme.spacing.md,
        gap: appTheme.spacing.md,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        borderRadius: appTheme.radius.panel,
        backgroundColor: appTheme.colors.surface,
    },
    heading: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        fontWeight: '600',
        textAlign: 'center',
        color: appTheme.colors.text,
    },
    description: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        textAlign: 'center',
        color: appTheme.colors.textMuted,
    },
    error: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.error,
    },
});
