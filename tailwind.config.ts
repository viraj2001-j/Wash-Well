import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: '#5c52e5',
          'purple-dark': '#4b41d0',
          'purple-light': '#7b72ec',
          lavender: '#e4e0fb',
          'hero-bg': '#f0effe',
          dark: '#181838',
          'dark-slate': '#0c162d',
          accent: '#10b981',
          gray: '#64748b',
          'light-gray': '#f8fafc',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'brand': '0 8px 32px rgba(92, 82, 229, 0.15)',
        'card': '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover': '0 12px 40px rgba(0,0,0,0.12)',
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #5c52e5 0%, #7b72ec 100%)',
        'gradient-dark': 'linear-gradient(135deg, #181838 0%, #1e1e4a 100%)',
      },
    },
  },
  plugins: [],
}

export default config
