import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react()],

  resolve: {
    dedupe: [
      'react',
      'react-dom',
      'styled-components',
    ],
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'styled-components',
    ],
  },

  define: {
    'process.env': JSON.stringify({
      NODE_ENV: mode,
    }),
    'process.env.NODE_ENV': JSON.stringify(mode),
  },
}))
