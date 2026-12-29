import type { Project } from "../project";

const project: Project = {
  slug: "spatial-computing-lab",
  order: 2,
  isPlaceholder: true, // Delete this line once the text is final
  title: "Spatial Computing Lab Website",
  summary:
    "A site where Merrimack's Spatial Computing Lab shares 360° photos and videos, with an admin portal so staff can publish without touching code.",
  team: "Solo project",
  art: "spatial-computing-lab.svg",
  problem: [
    "The lab had immersive 360° photos and videos from study abroad trips and campus events, and needed one place where anyone could look around inside them.",
    "Lab staff also needed to add and organize new media themselves.",
  ],
  parts: [
    "Built the whole site: public gallery, 360° viewer, admin portal, database and deployment.",
    "Made the viewer work with a mouse, a touchscreen and VR headset controls, with zoom and seekable 360° video.",
    "Built drag-and-drop uploads, albums, and a draft and publish workflow for lab staff.",
    "Wrote command-line scripts for managing admin accounts, with an audit log.",
  ],
  decisions: [
    {
      title: "Drafts stay private, even with the link",
      text: "Uploads are not served from a public folder. Every request goes through a route that checks the database first, so an unpublished photo returns a 404 unless an admin is signed in. Drafts are also marked <code>no-store</code>, so they don't linger in a cache.",
    },
    {
      title: "Video you can scrub",
      text: "The media route answers HTTP range requests with just the bytes the browser asked for. That lets visitors jump around in a 360° video instead of only playing it from the start.",
    },
    {
      title: "No public sign-up",
      text: "Only a handful of staff need accounts, so accounts can only be created from the server's command line. Sign-in is limited to five attempts a minute, and the admin routes that change media refuse requests from other websites.",
    },
    {
      title: "Simple to host",
      text: "The data lives in a single SQLite file, and the app runs as a systemd service under its own non-root account on the Merrimack Computer Science server.",
    },
  ],
  stack: ["Next.js", "TypeScript", "A-Frame (WebXR)", "SQLite", "Prisma", "Better Auth", "Tailwind CSS", "systemd"],
  repo: "https://github.com/phajj/spatial-computing-lab-website",
  viewer: {
    name: "photo-sphere",
    title: "Look around inside a 360° picture",
    intro: "Drag the picture, or select it and use the arrow keys. This is a small version of the lab site's viewer, showing a test grid instead of a photo.",
    text: "<p>A 360° photo is stored as one flat picture, twice as wide as it is tall. The viewer wraps it around the inside of a ball and puts you in the middle. That is why the grid lines bend together above and below you, and why the outline on the flat picture stretches when you look up or down.</p>",
  },
};

export default project;
