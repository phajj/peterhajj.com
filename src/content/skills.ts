/** One tile in the skills honeycomb. */
export interface Skill {
  name: string;
  logo: string; // File in src/images/logos, without .svg
  isDark?: boolean; // Black logos turn white, so they show on the dark tiles
}

/**
 * The tiles, from left to right and top to bottom. 19 tiles make a full hexagon.
 * To keep the shape, swap a tile instead of adding or removing one. New logos can come from https://devicon.dev.
 */
export const skills: Skill[] = [
  // Languages
  { name: "Java", logo: "java" },
  { name: "Python", logo: "python" },
  { name: "TypeScript", logo: "typescript" },

  // More languages, and version control
  { name: "JavaScript", logo: "javascript" },
  { name: "R", logo: "r" },
  { name: "Git", logo: "git" },
  { name: "GitHub", logo: "github", isDark: true },

  // Web and 3D
  { name: "React", logo: "react" },
  { name: "Next.js", logo: "nextjs", isDark: true },
  { name: "Node.js", logo: "nodejs" },
  { name: "Three.js", logo: "threejs", isDark: true },
  { name: "A-Frame", logo: "aframe" },

  // Infrastructure
  { name: "Linux", logo: "linux", isDark: true },
  { name: "Docker", logo: "docker" },
  { name: "Azure", logo: "azure" },
  { name: "Proxmox", logo: "proxmox" },

  // Data and tools
  { name: "SQL", logo: "database" },
  { name: "Cloudflare", logo: "cloudflare" },
  { name: "Claude Code", logo: "claude" },
];
