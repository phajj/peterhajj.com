import type { Project } from "../project";

const project: Project = {
  slug: "spatial-computing-lab",
  order: 2,
  title: "Spatial Computing Lab Website",
  summary:
    "A full-stack website for Merrimack's Spatial Computing Lab, with a 360° viewer, a media gallery and an admin portal for staff.",
  team: "Solo project",
  art: "spatial-computing-lab.webp",
  bannerArt: "spatial-computing-lab-banner.webp", // Only the photo, without the lab site around it
  problem: [
    "The lab has a library of 360° photos and videos from study abroad trips and campus events, and needed one centralized place to advertise them. Now anyone can step inside them from a browser, and staff can add new ones on their own.",
  ],
  partsTitle: "What it does", // A solo project, so this describes the site instead of Peter's share
  parts: [
    "<h3>For visitors</h3><p>Browse a gallery of 360° photos and videos from study abroad trips and campus events, then step inside one. Drag to look around, zoom in or go fullscreen.</p>",
    "<h3>For lab staff</h3><p>Drag in a photo or video and sort it into an album, such as one for each trip. Pick the view it opens on, then publish it when it's ready.</p>",
  ],
  decisions: [
    {
      title: "360° viewer with A-Frame",
      text: "A-Frame builds 3D scenes from HTML-like tags, and one tag wraps a photo around the visitor. On touchscreens it only turns left and right, so I wrote a component that tilts the view up and down too.",
    },
    {
      title: "Hosted on a campus server",
      text: "The site runs on Merrimack's Computer Science server as a systemd service, so it starts with the server and restarts after a crash. It has its own account without root access, and its database is a single SQLite file.",
    },
    {
      title: "Admin accounts from the command line",
      text: "There is no public sign-up. I built a set of commands that create, list, lock, reset and delete staff accounts. An audit log records every change and keeps an account's history after it is deleted.",
    },
  ],
  stack: ["Next.js", "TypeScript", "A-Frame (WebXR)", "SQLite", "Prisma", "Better Auth", "Tailwind CSS", "systemd"],
  repo: "https://github.com/phajj/spatial-computing-lab-website",
  viewer: {
    name: "photo-sphere",
    title: "Look around inside 360° photos",
    intro: "Drag a picture to look around, or select it and use the arrow keys.",
    text: `
<p>A 360° photo is saved as one flat picture. The viewer wraps it around you, like standing inside a ball.</p>
`,
    photos: [
      {
        file: "palamidi-fortress.webp",
        place: "Palamidi Fortress in Nafplio, Greece",
        text: `
<p>This was taken on a spring 2026 study abroad trip I got to go on as part of a grant to build the website. The view is from near the top of the fortress's famous thousand-step staircase.</p>
`,
      },
      {
        file: "epidaurus-theater.webp",
        still: "epidaurus-theater.webp",
        place: "Ancient Theater of Epidaurus, Greece",
        text: `
<p>This is the view from the stone seats near the middle of the theater, looking down at the stage.</p>
`,
      },
    ],
  },
};

export default project;
