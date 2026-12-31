import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // @skripta/ui is a workspace package shipped as TS source; one copy of React.
  resolve: { dedupe: ['react', 'react-dom'] },
})
