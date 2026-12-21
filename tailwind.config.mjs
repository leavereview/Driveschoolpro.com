/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // PetCare Brand Colors
        brand: {
          navy: '#1A1A2E',
          red: '#E94560',
          'red-dark': '#D13354',
          'red-light': '#FFE7EC',
          // The homepage's tinted bands. gray-50 beside white is 1.05:1, which nobody can see; this is 1.15:1.
          // Small print on it needs gray-600: gray-500 falls to 4.2:1.
          mist: '#ECEFF6',
        },
        // Text colors
        text: {
          primary: 'rgb(17, 24, 39)',
          secondary: 'rgb(75, 85, 99)',
          tertiary: 'rgb(107, 114, 128)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        // Headlines (h1, h2): the same face as the videos, end cards and carousels. 'Lexend Fallback' is
        // defined in global.css so text takes the same room before the web font arrives.
        display: ['Lexend', 'Lexend Fallback', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
