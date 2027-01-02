# peterhajj.com

My personal portfolio website that showcases who I am, what I've built and how to reach me.

## Run it

You need Node.js 22.19 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

- `npm run build` checks the types, runs the tests and writes the finished site to `dist/`.
- `npm test` runs only the tests.
- `npm run preview` serves that build locally.
- `npx wrangler dev` serves it the way Cloudflare does, including the 404 page.

### Test it on a phone

You need Docker, and the phone has to be on the same Wi-Fi.

1. Run `npm install`, then `docker compose up`.
2. Find your computer's local IP address. On Linux, run `hostname -I`.
3. Open `http://<that address>:8080` on the phone. On the computer itself, use http://localhost:8080.

Saved changes reload the page. Anyone on the network can open the server, so stop it with Ctrl+C when you are done.

## How it works

The site is plain HTML, CSS and TypeScript in `src/`. [Vite](https://vite.dev) runs the local server and builds everything into static files. There is no backend, so any static host can serve the site.

- **Pages:** `src/index.html` is the home page. `src/templates/` holds the project page and the shared header and footer.
- **Projects:** each one is a file in `src/content/projects/`. The script in `build/` turns it into a page and a home page card.
- **Placeholder text:** `isPlaceholder: true` in a project or role shows a "Placeholder text" tag on the site. Delete the line once the text is final.
- **Skills:** the honeycomb tiles are in `src/content/skills.ts`. Their logos are in `src/images/logos/`, mostly from [Devicon](https://devicon.dev) (MIT license).
- **Experience:** the roles on the home page timeline are in `src/content/experience.ts`. `src/timeline/` animates them, and they still show without it. A role's photo goes in `src/images/experience/`.
- **Opening:** the moving network on the home page is in `src/hero/`. It reacts to the mouse. The greeting is plain HTML and works without it.
- **Viewers:** the interactive pieces are in `src/viewers/`. Each one loads only on its own page, and the page keeps its drawing and text if a viewer can't run.
- **Contact links:** all in `src/content/settings.ts`. Email and resume stay hidden until they are filled in.
- **Hosting:** Cloudflare Workers serves `dist/`, set up in `wrangler.jsonc`.
- **Deploys:** Cloudflare builds and publishes every merge to `main`. Each pull request gets its own preview link.

## Add a project

1. Copy a file in `src/content/projects/` and change its text. Give it its own `slug`.
2. Put its drawing in `src/images/`.
3. If it needs a viewer, add its `name`, `title`, `intro` and `text`. Without one, the page shows the drawing.
4. Run `npm run build`. It tells you if a required field or picture is missing.

## Credits

The font is [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next), under the SIL Open Font License in `src/fonts/OFL.txt`.
