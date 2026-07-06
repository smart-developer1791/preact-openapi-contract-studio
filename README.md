<div align="center">

# ✦ Preact OpenAPI Contract Studio

**A desktop-first OpenAPI editor for YAML parsing, endpoint browsing, lint checks, and mock response preview.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![YAML](https://img.shields.io/badge/YAML-parser-cb171e?style=for-the-badge&logo=yaml&logoColor=ffffff)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## ✨ Highlights

- **YAML Parsing:** Uses `yaml` to parse editable OpenAPI 3.1 documents.
- **Import & Validate:** Loads YAML files and records validation status from contract checks.
- **Endpoint Tree:** Lists operations by method, path, summary, and response count.
- **Method Filters & cURL:** Filters operations by HTTP method and copies a ready cURL command.
- **Contract Lint:** Checks for version, info title, server URL, and operation responses.
- **Mock Preview:** Generates a lightweight JSON payload for the selected operation.
- **Desktop-First Contract UI:** Three-pane editor layout with mobile stacking and scrollable panes.

## 🧱 Project Structure

```text
src/
|-- main.tsx
|-- app.tsx           # YAML editor, endpoint explorer, lint panel, mock response
`-- index.css
```

## 🛠️ Tech Stack

- Preact 10 with Vite 8
- TypeScript 6
- Tailwind CSS 4
- `lucide-preact`
- `yaml`

## 📦 Included Sample Data

- `public/sample-openapi.yaml` includes a complete OpenAPI 3.1 contract.
- Use the in-app **Load sample** action to repopulate the YAML editor and endpoint explorer.

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 🔌 Extension Notes & Nuances

- This is a desktop-first tool because contract editors benefit from simultaneous code, navigation, and inspector panels.
- The current lint checks are intentionally lightweight; integrate Spectral for production-grade OpenAPI rules.
- Mock responses are deterministic placeholders and can be replaced with schema-driven generation.

## 🧪 Build & Checks

```bash
npm run build
npm run preview
```

## 🌐 Vercel Deployment

The repository includes a Vite-ready `vercel.json` with SPA rewrites.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📄 License

MIT License. See [LICENSE](./LICENSE).
