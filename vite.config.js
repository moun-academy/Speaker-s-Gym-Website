import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), {
    name: 'isolate-us-checkout-preview',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (process.env.VERCEL_ENV === 'production' || !ctx.filename.endsWith('/us.html')) return html
        return html
          .replace(/<!-- Google Tag Manager -->[\s\S]*?<!-- End Meta Pixel Code -->/, '')
          .replace(/<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<div id="root">/, '<div id="root">')
          .replace('<body>', '<body><div style="text-align:center;background:#ffdd79;color:#161616;padding:10px">Stripe sandbox · Test payments only · Analytics disabled</div>')
      }
    }
  }],
  // /us is its own small page (us.html), so ad visitors do not download the whole site.
  build: { rollupOptions: { input: { main: 'index.html', us: 'us.html' } } },
  // Vercel sets VERCEL_ENV to "production" or "preview" at build time. Preview builds use Stripe test mode.
  define: { __STRIPE_TEST_MODE__: JSON.stringify(process.env.VERCEL_ENV === 'preview') },
})
