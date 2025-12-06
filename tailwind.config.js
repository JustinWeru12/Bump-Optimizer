/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neutral: {
          background: '#F5F7FB',
          surface: '#FFFFFF',
          surfaceMuted: '#F9FAFE',
          border: '#ECEFF6',
          divider: 'rgba(31, 37, 58, 0.08)',
        },
        text: {
          primary: '#1C2340',
          secondary: 'rgba(28, 35, 64, 0.65)',
          tertiary: 'rgba(28, 35, 64, 0.45)',
          inverse: '#FFFFFF',
        },
        brand: {
          primary: '#6C63FF',
          primaryHover: '#5A52F5',
          primarySoft: 'rgba(108, 99, 255, 0.12)',
        },
        status: {
          success: '#27AE60',
          successSoft: 'rgba(39, 174, 96, 0.12)',
          warning: '#F2994A',
          warningSoft: 'rgba(242, 153, 74, 0.16)',
          danger: '#EB5757',
          dangerSoft: 'rgba(235, 87, 87, 0.14)',
          info: '#2D9CDB',
          infoSoft: 'rgba(45, 156, 219, 0.18)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'card': '24px',
        'button': '12px',
        'input': '14px',
        'segment': '8px',
      },
      boxShadow: {
        'card': '0 20px 40px rgba(15, 33, 75, 0.08)',
        'card-hover': '0 22px 42px rgba(15, 33, 75, 0.12)',
        'pill': '0 8px 20px rgba(13, 34, 75, 0.12)',
      },
      backgroundImage: {
        'ambient-gradient': 'linear-gradient(135deg, #EEF2FF 0%, #FDFDFF 40%, #F8FBFF 100%)',
      }
    },
  },
  plugins: [],
}
