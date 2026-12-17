// // import { defineConfig, loadEnv } from "vite";
// // import react from "@vitejs/plugin-react";
// // import path from "node:path";
// // import { fileURLToPath } from "node:url";

// // const rootDir = path.dirname(fileURLToPath(import.meta.url));

// // // The public cafe menu (src/api/menu.js) and rooms (src/api/roomsFeed.js)
// // // endpoints are served without an `Access-Control-Allow-Origin` header, so a
// // // browser cannot call them directly from another origin — the request would be
// // // blocked by CORS. Both the dev server and `vite preview` therefore proxy these
// // // paths same-origin to the API host, where CORS does not apply. Media (/media)
// // // is proxied too so uploaded images resolve same-origin during development.
// // //
// // // The target is configurable so staging/another backend can be used without
// // // editing code: set VITE_API_PROXY_TARGET (e.g. in .env.local). It defaults to
// // // the production API host.
// // const DEFAULT_PROXY_TARGET = "https://api.saharantechverse.com";

// // export default defineConfig(({ mode }) => {
// //   const env = loadEnv(mode, rootDir, "");
// //   const target = env.VITE_API_PROXY_TARGET || DEFAULT_PROXY_TARGET;

// //   const proxy = {
// //     "/api": { target, changeOrigin: true, secure: true },
// //     "/media": { target, changeOrigin: true, secure: true },
// //   };

// //   return {
// //     plugins: [react()],
// //     resolve: {
// //       alias: {
// //         "@": path.resolve(rootDir, "src"),
// //       },
// //     },
// //     server: {
// //       port: 3000,
// //       strictPort: true,
// //       proxy,
// //     },
// //     preview: {
// //       port: 3000,
// //       strictPort: true,
// //       proxy,
// //     },
// //   };
// // });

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
//         secure: false,
//       }
//     }
//   }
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