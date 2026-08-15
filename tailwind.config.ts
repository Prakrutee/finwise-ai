/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ── FinWise AI Brand Palette ─────────────────────────────────────────
        brand: {
          dark:    '#063737', // sidebar, headings, primary structural
          accent:  '#A25524', // buttons, CTAs, active states, alerts
          soft:    '#E8C9CF', // card bg, soft sections, hover states
          olive:   '#808000', // savings, goals, positive indicators
        },
        // Derived shades used in dark mode surfaces
        surface: {
          DEFAULT: '#FFFFFF',
          muted:   '#F8F4F0',
          border:  '#EDE8E3',
          dark:    '#0A4D4D', // dark mode card surface
          darker:  '#063737', // dark mode sidebar / base
        },
        // Semantic text colors
        ink: {
          DEFAULT: '#1A1A1A',
          secondary: '#5C5C5C',
          muted:   '#9E9E9E',
          inverse: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn:  '10px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.08)',
        'modal': '0 20px 60px -12px rgb(0 0 0 / 0.25)',
      },
      screens: {
        xs: '375px',
      },
    },
  },
  safelist: [
    // Budget/health status colors (dynamic)
    'bg-green-100', 'text-green-800', 'border-green-200',
    'dark:bg-green-900/30', 'dark:text-green-300',
    'bg-yellow-100', 'text-yellow-800', 'border-yellow-200',
    'dark:bg-yellow-900/30', 'dark:text-yellow-300',
    'bg-red-100', 'text-red-800', 'border-red-200',
    'dark:bg-red-900/30', 'dark:text-red-300',
    // Brand color utilities
    'bg-brand-accent', 'bg-brand-dark', 'bg-brand-soft', 'bg-brand-olive',
    'text-brand-accent', 'text-brand-dark', 'text-brand-olive',
    'border-brand-accent', 'border-brand-dark',
    // Progress bar widths
    'w-[5%]','w-[10%]','w-[15%]','w-[20%]','w-[25%]','w-[30%]','w-[35%]',
    'w-[40%]','w-[45%]','w-[50%]','w-[55%]','w-[60%]','w-[65%]',
    'w-[70%]','w-[75%]','w-[80%]','w-[85%]','w-[90%]','w-[95%]','w-[100%]',
  ],
  plugins: [],
}
