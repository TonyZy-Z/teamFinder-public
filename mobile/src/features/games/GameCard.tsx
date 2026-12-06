import type { Game } from './api';
import { Pressable, Text, StyleSheet } from 'react-native'
import { appTheme } from '@/constants/app-themes';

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
            {selected && 
                <Text style={styles.selectedLabel}>
                    Selected
                </Text>
            }
        </Pressable>
    );
}

const styles = StyleSheet.create({
    game: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        color: appTheme.colors.text,
    },
    option: {
        padding: appTheme.spacing.md,
        gap: appTheme.spacing.xs,
        borderWidth: 1,
        borderColor: appTheme.colors.border,
        borderRadius: appTheme.radius.panel,
        backgroundColor: appTheme.colors.surface,
    },
    selectedOption: {
        borderColor: appTheme.colors.accent,
        backgroundColor: appTheme.colors.input,
    },
    selectedLabel: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.accent,
    },
});
