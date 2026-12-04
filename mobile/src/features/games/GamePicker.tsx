import {
    ActivityIndicator,
    Button,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useGames } from './use-games';
import type { Game } from './api';
import GameCard from './GameCard';

type GamePickerProps = {
    selectedGameId: string | null;
    disabled: boolean;
    onSelect: (game: Game) => void;
}

export default function GamePicker({
    selectedGameId,
    disabled,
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
                    <GameCard
                        key={game.id}
                        game={game}
                        disabled={disabled}
                        selected={selectedGameId === game.id}
                        onSelect={onSelect}
                    />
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
});