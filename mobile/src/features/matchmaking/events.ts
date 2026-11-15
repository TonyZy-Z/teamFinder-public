import type { MatchmakingState } from './api';

// Describe the messages sent by the authenticated backend WebSocket
export type MatchmakingEvent = 
    | {
        type: 'connection.ready';
        user_id: number;
      }
    | {
        type: 'matchmaking.updated';
        state: MatchmakingState;
      };

// Parse and validate a backed message before allowing it into application state
export function parseMatchmakingEvent(
    message: string,
): MatchmakingEvent {
    const event: unknown = JSON.parse(message);

    if (
        typeof event !== 'object' ||
        event === null ||
        !('type' in event)
    ) {
        throw new Error("Invalid matchmaking event");
    }

    if (
        event.type === 'connection.ready' &&
        'user_id' in event &&
        typeof event.user_id === 'number' &&
        Number.isSafeInteger(event.user_id) &&
        event.user_id > 0
     ) {
        return {
            type: 'connection.ready',
            user_id: event.user_id,
        };
     }

     if (event.type === 'matchmaking.updated' && 'state' in event) {
        const state = event.state;

        if (typeof state === 'object' && state !== null && 'status' in state) {
            if (state.status === 'idle') {
                return {
                    type: 'matchmaking.updated',
                    state: { status: 'idle'},
                };
            }

            if (
                'game_id' in state &&
                typeof state.game_id === 'string' &&
                state.game_id !== ''
            ) {
                if (state.status === 'searching') {
                    return {
                        type: 'matchmaking.updated',
                        state: {
                            status: 'searching',
                            game_id: state.game_id,
                        },
                    };
                }

                if (
                    (state.status === 'pending' || state.status === 'ready') &&
                    'match_id' in state &&
                    typeof state.match_id === 'string' &&
                    state.match_id !== '' &&
                    'deadline' in state &&
                    typeof state.deadline === 'number' &&
                    Number.isSafeInteger(state.deadline) &&
                    state.deadline > 0
                ) {
                    return {
                        type: 'matchmaking.updated',
                        state: {
                            status: state.status,
                            game_id: state.game_id,
                            match_id: state.match_id,
                            deadline: state.deadline,
                        },
                    };
                }
            }
        }
     }
     throw new Error('Invalid matchmaking event');
}