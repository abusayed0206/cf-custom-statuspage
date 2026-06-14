# Cloudflare Tunnel Proxy & Custom Status Page

An Astro-based Cloudflare Worker project designed to act as a seamless reverse proxy for an origin server (like a Cloudflare Tunnel) while providing a premium, custom offline status page when the server goes down.

## 🚀 The Self-Hosting Superpower
Using this architecture, **any website can be self-hosted on your local PC or home server and exposed securely via Cloudflare**, while still maintaining a professional appearance even during downtime. 

Normally, if your self-hosted server shuts down or loses internet connection, visitors are greeted with ugly, default Cloudflare error pages (like Error 1033 or 521). This project fixes that by intercepting those network errors and rendering a beautiful, fully customized status page instead.

## ✨ Features

- **Transparent Proxying**: When your home server is online, this Cloudflare Worker proxies all traffic invisibly. Visitors see your real website.
- **Custom Error Interception**: Automatically catches Cloudflare `5xx` and `1xxx` errors (like 521 Web Server is Down, or 530/1033 Argo Tunnel Error).
- **Beautiful Offline UI**: Features a modern, glassmorphic status page with a dynamic animated background and your social/contact links.
- **SEO Protected**: Automatically injects strict `noindex, nofollow` headers and accurate HTTP error status codes so search engines and AI bots never accidentally index your offline page.
- **Zero Asset Masking**: Designed to completely prevent static file conflicts (like `favicon.ico`) with your origin website.

## 🛠️ How It Works

1. **The Middleware (`src/middleware.ts`)**: 
   Every incoming request hits this middleware first. It attempts to `fetch()` the content from your `ORIGIN_HOST`.
   - If your server responds successfully (e.g., 200 OK), the content is streamed directly to the visitor.
   - If the fetch fails or returns a 5xx error, the middleware internally routes the visitor to our custom error page.
2. **The Status Page (`src/pages/[...path].astro`)**: 
   A dynamic Astro catch-all route that parses the specific error code, displays a user-friendly explanation, and provides alternative links to your other professional profiles.

## ⚙️ Setup & Configuration

1. **Configure Origin**:
   Open `wrangler.jsonc` and set the `ORIGIN_HOST` variable to your internal tunnel address (the raw tunnel endpoint where your server actually lives):
   ```json
   "vars": {
     "ORIGIN_HOST": "internal.yourdomain.com"
   }
   ```

2. **Test Locally**:
   You can spin up the Astro dev server to test the proxy and error pages locally:
   ```sh
   npm install
   npm run dev
   ```
   *Tip: Visit `http://localhost:4321/?code=521` to preview specific error codes without needing to shut down your tunnel.*

3. **Deploy to Cloudflare**:
   Deploy the project directly to your Cloudflare Workers/Pages environment:
   ```sh
   npm run deploy
   ```

## 📝 Important Notes

- **Keep the `public/` folder clean!** Any static assets placed in the `public/` directory of this Astro project will be served *before* the proxy middleware runs. This means they will permanently override any file with the same name on your real website. Only use uniquely named files (like `offline-favicon.svg`) in this directory.
