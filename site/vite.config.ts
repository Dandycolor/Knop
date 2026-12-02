import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// `pnpm dev` → http://localhost:5173 ; `pnpm build:site` → site/dist (static, deploy anywhere)
export default defineConfig({ plugins: [react()], base: "./", build: { outDir: "dist", emptyOutDir: true } })
