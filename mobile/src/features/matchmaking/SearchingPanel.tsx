import { Text, View, Button, StyleSheet } from 'react-native';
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
            <Text>Finding your teammate...</Text>
            <Text>{gameName}</Text>
            {error !== '' && (
                <Text accessibilityRole='alert'>{error}</Text>
            )}
            <Button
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
        padding: 20,
        alignItems: 'center',
        marginVertical: 16,
        gap: 12,
        borderRadius: 12,
        backgroundColor: '#eff6ff'
    },
})