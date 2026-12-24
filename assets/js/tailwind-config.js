if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          sans: ['Inter', 'system-ui', 'sans-serif'],
          mono: ['JetBrains Mono', 'monospace'],
        },
        colors: {
          studio: {
            bg: '#F8FAFC',
            panel: '#FFFFFF',
            elevated: '#F1F5F9',
            card: '#F8FAFC',
            border: '#E2E8F0',
            hover: '#EFF6FF',
            selected: '#DBEAFE',
            text: '#334155',
            muted: '#64748B',
            accent: '#60A5FA',
            primary: '#3B82F6',
            success: '#22C55E',
            error: '#EF4444',
          }
        }
      }
    }
  };
}
