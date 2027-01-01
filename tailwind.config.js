/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: 'var(--bg)',
          elevated: 'var(--bg-elevated)',
          fg: 'var(--fg)',
          muted: 'var(--fg-muted)',
          accent: 'var(--accent)',
          'accent-fg': 'var(--accent-fg)',
          line: 'var(--line)',
          'line-strong': 'var(--line-strong)',
          glass: 'var(--glass)'
        },
        // Map legacy cyber-* tokens to active studio CSS variables so secondary routes stay cohesive
        cyber: {
          bg: 'var(--bg)',
          surface: 'var(--bg-elevated)',
          card: 'var(--bg-elevated)',
          border: 'var(--line-strong)',
          cyan: 'var(--accent)',
          emerald: '#10B981',
          violet: 'var(--accent)',
          amber: '#F59E0B',
          rose: '#F43F5E',
          dim: 'var(--fg-muted)',
          text: 'var(--fg)'
        }
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        'cyber-grid': 'none',
        'scanline-pattern': 'none',
      },
      boxShadow: {
        'neon-cyan': '0 0 20px -3px rgba(0, 240, 255, 0.4)',
        'neon-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.4)',
        'neon-violet': '0 0 20px -3px rgba(139, 92, 246, 0.4)',
        'cyber-card': '0 10px 30px -10px rgba(0, 0, 0, 0.7)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'grid-scroll': 'grid-scroll 25s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6', filter: 'drop-shadow(0 0 15px rgba(0,240,255,0.6))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 25px rgba(0,240,255,0.9))' },
        },
        'grid-scroll': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '40px 40px' },
        }
      }
    },
  },
  plugins: [],
}
