import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { logoutSession } from '@/features/auth/session';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { signedOut } from '@/features/auth/auth-slice';
import GamePicker from '@/features/games/GamePicker';
import type { Game } from '@/features/games/api'
import { useGames } from '@/features/games/use-games';
import { useMatchmakingSocket } from '@/features/matchmaking/use-matchmaking-socket';
import { getAccessToken } from '@/features/auth/token-storage';
import { 
    joinMatchmakingQueue, 
    cancelMatchmakingQueue,
    confirmMatch,
} from '@/features/matchmaking/api';
import { matchmakingStateReceived } from '@/features/matchmaking/matchmaking-slice';
import MatchFound from '@/features/matchmaking/MatchFound';
import VoiceSession from '@/features/voice/VoiceSession';
import SearchingPanel from '@/features/matchmaking/SearchingPanel';
import { appTheme } from '@/constants/app-themes';
import AppButton from '@/components/ui/AppButton';

export default function HomeScreen() {
    // subscribe to the current user's name in shared auth state
    const username = useAppSelector(
        (state) => state.auth.user?.username,
    );

    const dispatch = useAppDispatch();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError ] = useState('');
    const [selectedGame, setSelectedGame] = useState<Game | null>(null);

    // Receive the initial backend state and subsequent live matchmaking updates
    const {
        isConnected,
        error: matchmakingError,
        retry: retryMatchmaking,
    } = useMatchmakingSocket();

    // Show connecting feedback unti a state arrives or a connection error occurs
    const isLoadingMatchmaking = !isConnected && matchmakingError === '';

    // Subscribe to the latest backend matchmaking state stored in Redux
    const matchmaking = useAppSelector(
        (state) => state.matchmaking.current,
    );

    // Pull gamelist from server
    // Check whether the backend says the user is searching
    // If so, use .find() to return the first game object whose ID matches matchmaking.game_id
    const { data: games } = useGames();
    const searchingGame = matchmaking?.status === 'searching'
        ? games?.find((game) => game.id === matchmaking.game_id)
        : undefined;
    const [isJoining, setIsJoining] = useState(false);
    const [queueError, setQueueError] = useState('');
    const [isCanceling, setIsCanceling] = useState(false);

    const [isConfirming, setIsConfirming] = useState(false);
    const [confirmedMatchId, setConfirmedMatchId] = useState<string | null>(null);

    // Associate errors with a specific match so they do not appear on the next one
    const [confirmationError, setConfirmationError] = useState<{
        matchId: string;
        message: string;
    } | null>(null);

    // Check if we should disable game selection when user's matchmaking state is not idle
    const isGameSelectionDisabled = 
        !isConnected ||
        matchmaking?.status !== 'idle' ||
        isJoining ||
        isCanceling ||
        isConfirming ||
        isSigningOut;

    // Confirm this match and remember the user's successful acknowledgment.
    async function handleConfirmMatch() {
        if (
            matchmaking?.status !== 'pending' ||
            !isConnected ||
            isConfirming ||
            isJoining ||
            isCanceling ||
            isSigningOut ||
            confirmedMatchId === matchmaking.match_id || 
            Date.now() >= matchmaking.deadline
        ) {
            return;
        }

        const matchId = matchmaking.match_id;

        setConfirmationError(null);
        setIsConfirming(true);

        try {
            const accessToken = await getAccessToken();

            if (!accessToken) {
                throw new Error('Please sign in again');
            }

            await confirmMatch(accessToken, matchId);
            setConfirmedMatchId(matchId);

            // WebSocket notification advance shared state when both users confirm
        } catch (error) {
            setConfirmationError({
                matchId,
                message: error instanceof Error ? error.message : 'Unable to confirm match',
            });
        } finally {
            setIsConfirming(false);
        }
    }

    // Enter the selected game's queue and store the actual backend response
    async function handleStartMatching() {
        if (
            !selectedGame ||
            isJoining ||
            isCanceling ||
            isSigningOut ||
            isLoadingMatchmaking ||
            matchmakingError !== '' ||
            matchmaking?.status !== 'idle'
        ) {
            return;
        }

        setQueueError('');
        setIsJoining(true);

        try {
            const accessToken = await getAccessToken();

            if (!accessToken) {
                throw new Error('Please sign in again')
            }

            const current = await joinMatchmakingQueue(
                accessToken,
                selectedGame.id,
            );

            // Joining may immediately find a match, so use the returned state
            dispatch(matchmakingStateReceived(current));
        } catch (error) {
            setQueueError(
                error instanceof Error
                    ? error.message
                    : 'Unable to start matchmaking',
            );
        } finally {
            setIsJoining(false);
        }
    }

    // Cancel searching and store the actual state in case a match already formed
    async function handleCancelMatching() {
        if (
            isCanceling ||
            isJoining ||
            isSigningOut ||
            isLoadingMatchmaking ||
            matchmakingError !== '' ||
            matchmaking?.status !== 'searching'
        ) {
            return;
        }

        setQueueError('');
        setIsCanceling(true);

        try {
            const accessToken = await getAccessToken();

            if (!accessToken) {
                throw new Error('Please sign in again');
            }

            const current = await cancelMatchmakingQueue(accessToken);
            dispatch(matchmakingStateReceived(current));
        } catch (error) {
            setQueueError(
                error instanceof Error
                    ? error.message
                    : 'Unable to cancel matchmaking',
            );
        } finally {
            setIsCanceling(false);
        }
    }

    // Clear saved credentials before updating shared authentication state
    async function handleSignOut() {
        if (isSigningOut) {
            return;
        }

        setError('');
        setIsSigningOut(true);

        try {
            await logoutSession();
            dispatch(signedOut());
        } catch {
            setError("Unable to sign out. Please try again");
        } finally {
            setIsSigningOut(false)
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Welcome, {username ?? 'teammate'}</Text>
            <Text style={styles.description}>
                Find your next teammate in ...
            </Text>

            <GamePicker
                selectedGameId={selectedGame?.id ?? null}
                onSelect={setSelectedGame}
                disabled={isGameSelectionDisabled}
            />
            {/*Show loading before displaying the latest backend state*/}
            {isLoadingMatchmaking ? (
                <Text style={styles.description}>
                    Connecting to matchmaking updates...
                </Text>
            ): matchmakingError !== '' ? (
                <>
                    <Text style={styles.description} accessibilityRole="alert">
                        {matchmakingError}
                    </Text>
                    <View style={styles.actionContainer}>
                        <AppButton
                            title="Reconnect matchmaking"
                            onPress={retryMatchmaking}
                        />
                    </View>
                </>
            ) : matchmaking !== null && matchmaking.status !== 'searching'? (
                <Text style={styles.description}>
                    Matchmaking status: {matchmaking.status}
                </Text>
            ) : null}

            {/*Keep the pending match visible while waiting for both confirmations*/}
            {matchmaking?.status === 'pending' && (
                <MatchFound
                    key={matchmaking.match_id}
                    deadline={matchmaking.deadline}
                    isConfirming={
                        isConfirming || isJoining || isCanceling || isSigningOut
                    }
                    hasConfirmed={confirmedMatchId === matchmaking.match_id}
                    isConnected={isConnected}
                    error={
                        confirmationError?.matchId === matchmaking.match_id
                            ? confirmationError.message : ''
                    }
                    onJoin={handleConfirmMatch}
                />
            )}

            {/* Connect voice only after both participants have confirmed. */}
            {matchmaking?.status === 'ready' && (
                <VoiceSession
                    key={matchmaking.match_id}
                    matchId={matchmaking.match_id}
                />
            )}

            {/*Show erros from the queue entry request */}
            {queueError !== '' && matchmaking?.status !== 'searching' && (
                <Text style={styles.description} accessibilityRole="alert">
                    {queueError}
                </Text>
            )}

            {/*Allow queue entry only after status loads and a game is selected */}
            <View style={styles.actionContainer}>
                <AppButton
                    title={isJoining ? 'Starting search...' : 'Start Matching'}
                    onPress={handleStartMatching}
                    disabled={
                        !selectedGame ||
                        isJoining ||
                        isCanceling ||
                        isSigningOut ||
                        isLoadingMatchmaking ||
                        matchmakingError !== '' ||
                        matchmaking?.status !== 'idle'
                    }
                />
            </View>

            {matchmaking?.status === 'searching' && (
                <SearchingPanel
                    gameName={searchingGame?.name ?? 'Game details unavailable'}
                    isCanceling={isCanceling}
                    disabled={
                        !isConnected ||
                        isJoining ||
                        isSigningOut ||
                        matchmakingError !== ''
                    }
                    error={queueError}
                    onCancel={handleCancelMatching}
                />
            )}

            {error !== '' && (
                <Text style={styles.description} accessibilityRole="alert">
                    {error}
                </Text>
            )}
            <View style={styles.actionContainer}>
                <AppButton 
                    title={isSigningOut ? 'Signing out...' : 'Sign out'}
                    onPress={handleSignOut}
                    disabled={
                        isSigningOut ||
                        isJoining ||
                        isCanceling ||
                        isConfirming ||
                        matchmaking?.status === 'ready'
                    }
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container:{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: appTheme.spacing.lg,
        backgroundColor: appTheme.colors.background,
    },
    actionContainer: {
        width: '100%',
        maxWidth: 360,
        marginTop: appTheme.spacing.md,
    },
    title: {
        fontFamily: appTheme.fontFamily,
        fontSize: appTheme.fontSize.heading,
        fontWeight: 'bold',
        color: appTheme.colors.text,
    },
    description: {
        fontFamily: appTheme.fontFamily,
        marginTop: 12,
        fontSize: appTheme.fontSize.body,
        color: appTheme.colors.textMuted,
    },
});
