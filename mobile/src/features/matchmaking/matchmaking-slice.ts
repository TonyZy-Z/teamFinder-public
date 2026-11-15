import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { signedOut } from '@/features/auth/auth-slice';
import type { MatchmakingState } from './api';

// Describe the client's latest known backend matchmaking state.
export type MatchmakingSliceState = {
    current: MatchmakingState | null;
};

const initialState: MatchmakingSliceState = {
    current: null,
};

const matchmakingSlice = createSlice({
    name: 'matchmaking',
    initialState,
    reducers: {
        matchmakingStateReceived(
            state,
            action: PayloadAction<MatchmakingState>,
        ) {
            state.current = action.payload;
        },
    },
    // Clear the previous user's matchmaking state when they sign out
    extraReducers: (builder) => {
        builder.addCase(signedOut, (state) => {
            state.current = null;
        });
    },
});

// Update shared state from an API response or, later, a WebSocket event
export const { matchmakingStateReceived } = matchmakingSlice.actions;

// Register this reducer in the application store
export default matchmakingSlice.reducer;