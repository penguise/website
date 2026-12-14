<h1 align="center">Penguise Website</h1>

<p align="center">
  <img src="public/wheel.webp" alt="Eight penguins in the eight player colors, each with a role prop" width="320">
</p>

This repository hosts the browser version of [Penguise](https://github.com/penguise/penguise), a multiplayer social deduction game made in Unity. It is a Next.js app that loads the Unity WebGL build into a full-window canvas. It is deployed on Vercel at [penguise.odest.dev](https://penguise.odest.dev).

## How it works

- `app/page.tsx` loads the Unity loader script, starts the game on the canvas and shows the loading screen until the game is ready.
- The loading screen shows the role wheel with the load percentage in its centre. When the download is done and Unity is preparing the game, a turning "Preparing game" ring replaces the percentage.
- `next.config.ts` sets the response headers for the build: `Content-Encoding: br` and the right `Content-Type` for the Brotli-compressed files, and `Cache-Control: public, max-age=0, must-revalidate` so browsers revalidate files that keep their names between builds.

## Unity build

The game repository builds its WebGL release into `public/penguise`:

| Path | Contents |
| --- | --- |
| `public/penguise/Build` | `penguise.loader.js` and the Brotli-compressed data, framework and WebAssembly files |
| `public/penguise/StreamingAssets` | Unity Services project configuration |

The build files are tracked in git. The `index.html` and `TemplateData/` that Unity generates are ignored, because this app supplies the page.

## Development

Requirements: Node.js and pnpm.

```sh
pnpm install
pnpm dev
```

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run the TypeScript compiler without output |
| `pnpm format` | Format TypeScript files with Prettier |

## Tech

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4 and shadcn/ui components
- Vercel hosting
