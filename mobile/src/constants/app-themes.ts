import { Platform } from 'react-native';

export const appTheme = {
    // Shared monospace font
    fontFamily: Platform.select({
        ios: 'ui-monospace',
        default: 'monospace',
    }),
    colors: {
        background: '#080D0A',
        surface: '#101A13',
        input: '#0B140E',
        text: '#B8F5C5',
        textMuted: '#829B88',
        accent: '#4ADE80',
        accentPressed: '#22C55E',
        onAccent: '#07110B',
        border: '#304B38',
        error: '#FDA4AF',
        disabledBackground: '#1B2A20',
        disabledText: '#718577',
        warning: '#FBBF24',
        warningPressed: '#F59E0B',
        onWarning: '#171006',
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
    },
    radius: {
        input: 6,
        button: 6,
        panel: 10,
    },
    fontSize: {
        caption: 13,
        body: 16,
        button: 16,
        heading: 28,
    },
} as const;
