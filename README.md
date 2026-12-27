# peterhajj.com

My personal portfolio website that showcases who I am, what I've built and how to reach me.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

- `npm run build` checks the types and writes the finished site to `dist/`.
- `npm run preview` serves that build locally.

## How it works

The site is plain HTML, CSS and TypeScript in `src/`. [Vite](https://vite.dev) runs the local server and builds everything into static files. There is no backend, so any static host can serve the site.
