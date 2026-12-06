import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6EF',
        sand: '#F2E5D0',
        cream: '#FFFDF9',
        linen: '#F5EFE6',
        espresso: '#1C1510',
        bark: '#2C221A',
        taupe: '#5E5247',
        stone: '#695B50',
        brass: '#805A23',
        gold: '#B68A42',
        hairline: '#E6DDD0',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 10px 34px -12px rgba(28, 21, 16, 0.08)',
        card: '0 4px 20px -6px rgba(28, 21, 16, 0.06)',
        elevated: '0 20px 50px -18px rgba(28, 21, 16, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
