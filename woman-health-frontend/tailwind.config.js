/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx,mdx}',
    './components/**/*.{js,jsx,ts,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        medicalBlue: '#1E3A8A',
        medicalLightBlue: '#DBEAFE',
        medicalAlertRed: '#DC2626',
      },
      boxShadow: {
        card: '0 4px 14px rgba(30, 58, 138, 0.08)',
      },
    },
  },
  plugins: [],
};
