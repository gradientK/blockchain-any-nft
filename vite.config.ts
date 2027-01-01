import { copyFileSync, mkdirSync, readFileSync } from "node:fs"
import { defineConfig, type Plugin } from "vite"
import react from "@vitejs/plugin-react"

const outDir = "build"

// Gives every page in src/App.tsx its own copy of index.html, so opening or
// refreshing a link such as /admin/ works on a plain static host.
// 404.html lets hosts that support it show the site's own Page Not Found.
function pageFiles(): Plugin {
  return {
    name: "page-files",
    apply: "build",
    closeBundle() {
      const app = readFileSync("src/App.tsx", "utf8")
      const pages = [...app.matchAll(/<Route path="\/([\w-]+)\/"/g)].map((match) => match[1])
      if (pages.length === 0) throw new Error("No pages found in src/App.tsx")
      for (const page of pages) {
        mkdirSync(`${outDir}/${page}`, { recursive: true })
        copyFileSync(`${outDir}/index.html`, `${outDir}/${page}/index.html`)
      }
      copyFileSync(`${outDir}/index.html`, `${outDir}/404.html`)
    },
  }
}

export default defineConfig({
  plugins: [react(), pageFiles()],
  server: { port: 3000 },
  build: { outDir },
})