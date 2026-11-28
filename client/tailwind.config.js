/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: '#FAF8F4',
          dark: '#121413',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#1A1D1B',
        },
        ink: {
          light: '#1B1B1F',
          dark: '#F3F1EC',
        },
        muted: {
          light: '#6B6B73',
          dark: '#A6A59E',
        },
        border: {
          light: '#E6E2DA',
          dark: '#2A2F2C',
        },
        primary: {
          DEFAULT: '#1F4D3A',
          hover: '#163A2C',
          dark: '#2C6E53',
          darkHover: '#388B69',
          surface: '#EBF3EF',
          darkSurface: '#14251E',
        },
        accent: {
          DEFAULT: '#E8A33D',
          hover: '#D4922F',
          dark: '#F5B853',
          surface: '#FDF7EC',
          darkSurface: '#2B2215',
        },
        danger: {
          DEFAULT: '#B3261E',
          surface: '#FCEEEE',
          dark: '#E06B65',
        },
        success: {
          DEFAULT: '#2E7D32',
          surface: '#EBF6EC',
          dark: '#4CAF50',
        }
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '6px',
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '10px',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        card: '0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        elevated: '0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}

