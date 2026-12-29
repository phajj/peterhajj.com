# peterhajj.com

Peter Hajj's portfolio website. The main audience is recruiters, then classmates. Within about a minute, a recruiter should know who Peter is, what Peter has built and how to get in touch.

## About Peter

Only facts that appear on the public site belong here.

- **School:** senior at Merrimack College, graduating December 2027. Computer Science major, with minors in Mathematics and Digital Media Creation.
- **Looking for:** a possible summer 2027 internship, and a full-time job after graduation.
- **Interests:** infrastructure, network engineering, DevOps, InfoSec.
- **Contact:** hajjp@merrimack.edu, [LinkedIn](https://www.linkedin.com/in/hajjpeter/), [GitHub](https://github.com/phajj).
- **Experience:**
  - Lab Manager of the Emergent Technologies and Spatial Computing labs
  - DevOps Engineer intern at oneITz, summer 2026 (finished)
  - iTEC Peer Mentor
  - President of the Merrimack Computer Club
  - IT Help Desk Technician (past role)

## Featured projects

- **[Spatial Computing Lab Website](https://github.com/phajj/spatial-computing-lab-website):** solo. Viewer: a 360 viewer.
- **[Hard Drive Reliability Analysis](https://github.com/phajj/Hard-Drive-Reliability-Analysis):** team of two. Peter's parts: sampling, manufacturer comparison, failure-rate models, results site. No viewer: the project poster and a results site screenshot, plus a link to the paper.
- **[VAMPIRE Music Player](https://github.com/phajj/VAMPIRE-Music-Player):** team of three. Peter's parts: project manager, microphone listener, wake word detection, Maven build, most of the UML. Viewer: the path of a voice command.
- **[Season and Lunar Simulation](https://github.com/phajj/Hajj-Higgins-Salamanca-CSC3210-FinalProject):** team of three. Peter's parts: project manager, calendar, sun and moon cycle, campfire time travel, pause menu. No viewer: screenshots from the user manual.

## Stack

- Plain HTML, CSS and TypeScript in `src/`, with no framework. Vite builds it to static files in `dist/`.
- Three.js, only in the home page opening (`src/hero/`) and the project viewers.
- Hosted on Cloudflare Workers static assets, on the free plan.

## Rules

- **Static only:** no Worker script, no backend. The Wrangler config serves `dist/` and nothing else.
- **Free only:** no paid plans, fonts, templates or services. Never add a payment method.
- **Portable:** keep Cloudflare-specific setup in the Wrangler config, so the site can move hosts.
- **No secrets:** never commit API tokens. This repo is public, and so is its history.
- **Ask before adding a dependency.**

## Content

- Never invent metrics, outcomes, dates or skills. If something is missing or two sources disagree, ask.
- Read a project's code and README before describing it.
- For team projects, give the team size and Peter's parts. Do not name teammates in the site's text.
- Do not name or link private repos.
- Each project is one content file. A TypeScript build script fills one HTML template from it, so adding a project must not need a layout change.
- The resume is a link to a live Google Doc. Do not commit a resume file.
- Do not use em dashes or emojis.

## Design

- The home page opens with a full-screen interactive network, then About, Experience and Projects. Every page ends with a bar that has the contact links and copyright. Its layout is inspired by benscott.dev, with our own code and artwork.
- The site is dark only. Blue is the main color and orange the accent.
- Each project page has its own interactive viewer, except Hard Drive Reliability Analysis, which shows its poster, and Season and Lunar Simulation, which shows screenshots.
- Pages must load and read fine without JavaScript, WebGL or the viewer.
- Every viewer has a still image and a text version, and loads only on its own page.
- Support phones, keyboards, screen readers and reduced motion.
- Self-host fonts, and use only open-license ones.

## Workflow

- `main` only changes through pull requests. Keep each one small.
- Name branches with a prefix, such as `feat/project-pages` or `docs/readme`.
- Commit messages are one prefixed subject line, such as `feat: add project pages`, with no body and no co-author line.
- Get Peter's approval before every commit, push and merge.
- Check the current Cloudflare docs before changing hosting, since limits and commands change.

## Before calling work done

- Run the production build.
- Check phone and desktop widths, keyboard use, reduced motion and broken links.
- Say what was checked and what could not be.
