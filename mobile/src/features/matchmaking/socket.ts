import { API_BASE_URL } from '@/lib/api';

// Open a native WebSocket connection authenticated with the user's access token
export function createMatchmakingSocket(
    accessToken: string,
): WebSocket {
    if (!API_BASE_URL) {
        throw new Error('EXPO_PUBLIC_API_URL is not configured');
    }
    
    const url = new URL(API_BASE_URL);

    // WebSockets use ws for local HTTP and wss for production HTTPS
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.pathname = '/ws';
    url.search = '';
    url.hash = ''

    // Describe the native constructor's supported authentication-header option.
    const NativeWebSocket = WebSocket as unknown as {
        new (
            url: string,
            protocols: string[] | null,
            options: { headers: Record<string, string>},
        ): WebSocket;
    };

    return new NativeWebSocket(url.toString(), null, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
}