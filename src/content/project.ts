/** A picture in src/images, with a description for people who can't see it. */
export interface ProjectImage {
  file: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

/** One technical decision: what was done and why. */
export interface Decision {
  title: string;
  text: string;
}

/** The interactive viewers in src/viewers. */
export type ViewerName = "live-sky" | "photo-sphere" | "spinning-drive" | "voice-path";

/** An interactive piece at the top of a project page. */
export interface ProjectViewer {
  name: ViewerName;
  title: string;
  intro: string;
  text: string; // HTML that tells the same story to people who can't use the viewer
}

/**
 * Everything the site shows about one project.
 * To add a project, add one file to src/content/projects that exports a Project as its default.
 * The build stops with an error if a required field is missing.
 * Text fields may contain simple HTML such as <code>.
 */
export interface Project {
  slug: string; // The page's address: /projects/<slug>/
  order: number; // Lower numbers come first on the home page
  isPlaceholder?: boolean; // Marks all of the project's text as placeholder on the site
  title: string;
  summary: string; // One or two plain sentences for the home page and search results
  team: string;
  art: string; // Drawing in src/images, shown on the home page and at the top of the project page
  problem: string[];
  parts: string[]; // What Peter did
  decisions: Decision[];
  result?: string[];
  stack: string[];
  repo: string;
  links?: { label: string; url: string }[];
  images?: ProjectImage[];
  viewer?: ProjectViewer; // Without one, the page shows the drawing
}
