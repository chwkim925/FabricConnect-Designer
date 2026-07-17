import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5174,
    open: false,
    middlewareMode: false,
  },
  preview: {
    port: 5174,
  },
  define: {
    'process.env.SAVE_CONFIG_API': JSON.stringify(true)
  }
})
