

// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import { fileURLToPath } from 'url'
// import { dirname, resolve } from 'path'

// const __filename = fileURLToPath(import.meta.url)
// const __dirname = dirname(__filename)

// export default defineConfig({
//   plugins: [react()],
//   resolve: {
//     alias: {
//       '@': resolve(__dirname, './src'),
//     },
//   },
//   server: {
//     host: '127.0.0.1',
//     port: 3000,
//     proxy: {
//       '/api': {
//         target: 'https://api.saharantechverse.com',
//         changeOrigin: true,
//         secure: true,
//       },
//       '/media': {
//         target: 'https://api.saharantechverse.com',
//         changeOrigin: true,
//         secure: true,
//       },
//     },
//   },
// })


import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 3000,
    proxy: {
      '/api': {
        target: 'https://api.saharantechverse.com',
        changeOrigin: true,
        secure: true,
      },
      '/media': {
        target: 'https://api.saharantechverse.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
