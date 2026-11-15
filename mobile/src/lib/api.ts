// Share the backed address across API modules
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Preserve the HTTP status so callers can handle different failures
export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError'
    }
}

if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured');
}