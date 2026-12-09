import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port:3001,
    //strictPort: true, //3001 use hoy to 3002 na thava de 3001 j reva dey
  }
})
