/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}','./components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FBF9F4',
        surface: '#FFFFFF',
        subtle: '#F3EFE6',
        border: '#E2DCCB',
        ink: '#14213D',
        muted: '#5B6475',
        primary: { DEFAULT:'#1F2F5C', hover:'#16244A', soft:'#F4ECD6' },
        confirmed: { fg:'#146C43', bg:'#E3F4EA' },
        unclear: { fg:'#8A5A00', bg:'#FFF1D6' },
        missing: { fg:'#A12B3A', bg:'#FCE4E7' },
      },
      borderRadius: { card:'12px', input:'8px', pill:'999px' },
      fontFamily: {
        heading: ['var(--font-fraunces)'],
        body: ['var(--font-dm)'],
        mono: ['var(--font-jetbrains)'],
      },
      maxWidth: { content:'1200px' },
      boxShadow: { soft:'0 1px 2px rgba(20,33,61,0.06),0 4px 12px rgba(20,33,61,0.04)' },
    },
  },
  plugins: [],
}
