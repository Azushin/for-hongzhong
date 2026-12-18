import path from 'node:path'
import { mailbox } from './public-contact.json'
import { z } from 'zod'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), {
    name: 'company-contact',
    transformIndexHtml: html => html.replaceAll('__COMPANY_EMAIL__', z.email().parse(mailbox)),
  }],
  build: { target: ['ios14', 'safari14', 'chrome88', 'firefox90'] },
  server: { host: '127.0.0.1', port: 3000 },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
