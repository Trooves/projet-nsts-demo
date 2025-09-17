import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    base: './',
    plugins: [
        react(),
    ],
    server: {
        port: 5173
    },
    css: {
        postcss: path.resolve(__dirname, '../../postcss.config.js')
    }
})
