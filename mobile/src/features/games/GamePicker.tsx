import {
    ActivityIndicator,
    Button,
    StyleSheet,
    Text,
    View,
    Pressable,
} from 'react-native';

import { useGames } from './use-games';
import type { Game } from './api';

type GamePickerProps = {
    selectedGameId: string | null;
    onSelect: (game: Game) => void
}

export default function GamePicker({
    selectedGameId,
    onSelect,
}: GamePickerProps) {
    const { data: games, isPending, isFetching, error, refetch } = useGames();

    if (isPending) {
        return(
            <View style={styles.container}>
                <ActivityIndicator />
                <Text>Loading games...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Text accessibilityRole="alert">{error.message}</Text>
                <Button 
                    title="Retry"
                    disabled={isFetching}
                    onPress={() => {
                        void refetch()
                    }}    
                />
            </View>
        );
    }
    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Choose a game</Text>

            {games?.map((game) => (
                <Pressable
                    key={game.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selectedGameId === game.id}}
                    onPress={() => onSelect(game)}
                    style={[
                        styles.option,
                        selectedGameId === game.id && styles.selectedOption,
                    ]}
                >
                    <Text style={styles.game}>{game.name}</Text>
                </Pressable>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        maxWidth: 360,
        marginVertical: 24,
        gap: 12,
    },
    heading: {
        fontSize: 20,
        fontWeight: '600',
        color: '#111827',
    },
    game: {
        fontSize: 16,
        color: '#111827'
    },
    option: {
        padding: 14,
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
    },
    selectedOption: {
        borderColor: '#2563eb',
        backgroundColor: '#dbeafe',
    }
});