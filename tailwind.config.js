/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'focus-ring': '#2F6BFF',
        'text-primary': '#0A0A0B',
        'text-muted': '#6B6B73',
        'text-subtle': '#9A9AA3',
        surface: '#F7F7F8',
        'surface-hover': '#EFEFF1',
        'border-hairline': '#E5E5E8',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f3f3f4',
        'surface-container': '#eeeeee',
        'surface-container-high': '#e8e8e8',
        'surface-container-highest': '#e2e2e2',
        'on-surface': '#1a1c1c',
        'on-surface-variant': '#46464a',
        'secondary-container': '#e3e1eb',
        'on-secondary-container': '#64646c',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'inverse-surface': '#2f3131',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
      fontFamily: {
        sans: ['Inter Variable', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
