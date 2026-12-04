import type { Game } from './api';
import { Pressable, Text, StyleSheet } from 'react-native'

type GameCardProps = {
    game: Game;
    selected: boolean;
    disabled: boolean;
    onSelect: (game: Game) => void;
};

export default function GameCard({
    game,
    selected,
    disabled,
    onSelect,
}: GameCardProps){
    return (
        <Pressable
            style={[
                styles.option,
                selected && styles.selectedOption
            ]}
            accessibilityRole="radio"
            disabled={disabled}
            accessibilityState={{
                checked: selected,
                disabled: disabled,
            }}
            onPress={() => onSelect(game)}
        >
            <Text style={styles.game}>{game.name}</Text>
            {selected && <Text>Selected</Text>}
        </Pressable>
    );
}

const styles = StyleSheet.create({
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