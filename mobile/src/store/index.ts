import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/auth-slice';
import matchmakingReducer from '@/features/matchmaking/matchmaking-slice';

// Register each area of shared application state.
export const store = configureStore({
    reducer: {
        auth: authReducer,
        matchmaking: matchmakingReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;