const brand = {
  base: 'var(--brand-primary)',
  light: 'var(--brand-primary-light)',
  dark: 'var(--brand-primary-dark)',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    // Desktop-first: every breakpoint is a max-width. Order matters (xsm must win).
    screens: {
      sm: { max: '768px' },
      md: { max: '991px' },
      lg: { max: '1023px' },
      xl: { max: '1279px' },
      '2xl': { max: '1535px' },
      xsm: { max: '640px' },
    },
    extend: {
      colors: {
        primary: {
          50: brand.light,
          500: brand.base,
          600: brand.base,
          700: brand.base,
          900: brand.dark,
          950: brand.dark,
        },
        secondary: { 50: '#fff7ed', 400: '#ff9332' },
        gray: {
          50: '#eff0f3',
          100: '#ccd1d8',
          200: '#b4bbc6',
          300: '#929cab',
          400: '#7d899b',
          500: '#5c6b82',
          600: '#546176',
          700: '#414c5c',
          800: '#333b48',
          900: '#272d37',
        },
        graySecondary: { light: '#f9f9fa', DEFAULT: '#8a9cbb', dark: '#f3f6fc' },
        custom: { gray: { DEFAULT: '#eaeaea', border: '#eeeeee' } },
        skelton: '#eeeeee',
        requiredfield: '#b32318',
      },
      spacing: {
        xxsm: '4px',
        xsm: '6px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        xxl: '40px',
      },
      borderRadius: { xsm: '2px', sm: '4px', md: '6px', lg: '8px', full: '12px' },
      borderWidth: { 1: '1px' },
      boxShadow: {
        sm: '0px 1px 3px 0px rgba(16, 24, 40, 0.04)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        lg: '0px 12px 16px -4px rgba(16, 24, 40, 0.08), 0px 4px 6px -2px rgba(16, 24, 40, 0.03)',
        xl: '0px 20px 24px -4px rgba(16, 24, 40, 0.10), 0px 8px 8px -4px rgba(16, 24, 40, 0.04)',
        mapDo: '0px 4px 14px 0px rgba(0, 0, 0, 0.10)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
