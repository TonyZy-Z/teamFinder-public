import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useGames } from './use-games';
import type { Game } from './api';
import GameCard from './GameCard';
import { appTheme } from '@/constants/app-themes';
import AppButton from '@/components/ui/AppButton';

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
                <ActivityIndicator color={appTheme.colors.accent}/>
                <Text style={styles.description}>Loading games...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Text style={styles.error} accessibilityRole="alert">{error.message}</Text>
                <AppButton 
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
    description: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.body,
        color: appTheme.colors.textMuted,
    },
    error: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.caption,
        color: appTheme.colors.error,
    },

});