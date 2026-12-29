import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

const ARAMA =
  'Turkish high-school science simulation site (grades 9-12: physics, chemistry, biology), trial version. Visitors pick a grade and a subject, browse the list of planned simulations and open their pages. Blue graph-paper hero with a glass vessel of water, a wooden block and a steel ball.'

// SITE_KOKU: site bir alt klasörde yayımlanıyorsa o yol (GitHub Pages'te "/deneylab/").
// "deneme" kipi: tek klasörden açılan, adresi # ile çalışan test sürümü.
export default defineConfig(({ mode }) => ({
  base: mode === 'deneme' ? './' : (process.env.SITE_KOKU ?? '/'),
  plugins: [
    react(),
    tailwindcss(),
    mode === 'deneme' && {
      name: 'deneme-bilgisi',
      transformIndexHtml: (html: string) => html.replace('</title>', `</title>\n    <meta name="claude:search" content="${ARAMA}" />`),
    },
  ],
  // Deneme sürümü aynı bağlantıda güncellenir; dosya adları sabit kalır
  build:
    mode === 'deneme'
      ? { rollupOptions: { output: { entryFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } }
      : {},
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
}))
