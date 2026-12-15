# Spindel Website

A static, single-page website (HTML, CSS and vanilla JavaScript) with German/English/Russian language switching.

## Project structure

```
index.html        Main page
css/styles.css    Styles
js/main.js        Page behaviour
js/i18n.js        Translations / language switching
images/           Images
serve.ps1         Local dev server (PowerShell, no installs needed)
robots.txt        Crawler rules
sitemap.xml       Sitemap
```

## Build

There is **no build step**. No dependencies, bundler or package manager are needed. The files are served as they are.

## Run locally

### Windows (PowerShell), no installs needed

From the project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Open <http://localhost:8080>. Press Ctrl+C to stop. To use another port, add `-Port 3000`.

### Alternatives (if you have them installed)

```sh
python -m http.server 8080     # Python
npx serve -l 8080 .            # Node.js
```

## Deployment

The site is static, so it deploys directly to GitHub Pages.

### 1. Publish on GitHub Pages

1. Push this repo to GitHub (`NikitaDyskin96/Spindel-website`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose branch `main` and folder `/ (root)`, then **Save**.
4. After a minute the site is live at `https://nikitadyskin96.github.io/Spindel-website/`.

### 2. Connect a Hostpoint domain

1. In **Settings → Pages → Custom domain**, enter your domain (`www.simonsayslearngerman.ch`) and **Save**. The repo already contains the matching `CNAME` file.
2. In the Hostpoint control panel, open **Domains → (your domain) → DNS** and add these records:

   | Type  | Name  | Value                                  |
   | ----- | ----- | -------------------------------------- |
   | CNAME | `www` | `nikitadyskin96.github.io`             |
   | A     | `@`   | `185.199.108.153`                      |
   | A     | `@`   | `185.199.109.153`                      |
   | A     | `@`   | `185.199.110.153`                      |
   | A     | `@`   | `185.199.111.153`                      |

   Remove any existing A, AAAA or CNAME records on `@` and `www` that conflict, such as Hostpoint's default web hosting records. If you don't use the Hostpoint web hosting for this domain, that's fine.
3. Wait for DNS to propagate (minutes to a few hours). GitHub then shows a green check next to the domain.
4. Tick **Enforce HTTPS** in the Pages settings once it's available. GitHub issues the certificate automatically.

If you set the custom domain to `www.simonsayslearngerman.ch`, GitHub redirects the bare domain to it automatically.

### 3. Before going live

The domain `www.simonsayslearngerman.ch` is already set in:

- `index.html` (canonical and alternate-language links)
- `robots.txt` (sitemap URL)
- `sitemap.xml`
- `CNAME`

The contact email is `simon@simonsayslearngerman.ch` (set in `js/main.js` and `index.html`).

Fonts are loaded from Google Fonts, so an internet connection is needed to see them.
