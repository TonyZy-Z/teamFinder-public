import { getProfile, type UserProfile } from './api'
import { getAccessToken, deleteAccessToken } from './token-storage'
import { ApiError } from '@/lib/api'

// Retrieve the account associated with the saved login token
export async function getCurrentUser(): Promise<UserProfile> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error('Please sign in to continue');
    }

    return getProfile(accessToken);
}

// Check whether a saved token still belongs to a valid account
export async function restoreSession(): Promise<UserProfile | null> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        return null;
    }

    try {
        return await getProfile(accessToken);
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            await deleteAccessToken();
            return null;
        }
        
        throw error;
    }
}

// Remove the credentials used to restore this device's session
export async function logoutSession(): Promise<void> {
    await deleteAccessToken();
}

