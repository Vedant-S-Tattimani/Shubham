# Shubham

An AI/ML engineering portfolio with projects, skills, and ways to connect.

- Home: `/`
- About and skills: `/studio/`
- Projects: `/work/`
- FraudGuard AI: `/work/fraudguard-ai/`
- Contact: `/contact/`

## Run locally

Serve this directory with any static HTTP server. If Python 3 is installed, run:

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/. A plain Python server does not read Cloudflare's `_headers` and `_redirects` files.

## Deploy to Cloudflare Pages

These files are the static build output. For dashboard Direct Upload, upload this output folder or a ZIP with `index.html` at the archive root. With Git integration, choose the `main` branch, no framework, no build command, and the repository root as the output directory. No Functions, secrets, environment variables, or package install are needed.

The Contact page creates a local email draft, not a server submission. FraudGuard AI is in development; its cover is a concept illustration, not a product screenshot.

Cloudflare reference: https://developers.cloudflare.com/pages/get-started/
