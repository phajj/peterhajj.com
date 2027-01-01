/** A picture in src/images, with a description for people who can't see it. */
export interface ProjectImage {
  file: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  still?: string; // For animations: a picture in src/images for people who prefer reduced motion
}

/** One technical decision: what was done and why. */
export interface Decision {
  title: string;
  text: string;
}

/** The interactive viewers in src/viewers. */
export type ViewerName = "photo-sphere" | "voice-path";

/** A 360 photo that visitors can look around in. */
export interface SpherePhoto {
  file?: string; // In src/images/360, 4096 by 2048 pixels. Without one, only the local dev server shows the photo's spot
  still?: string; // Picture in src/images shown until the viewer loads. The project's art by default
  place: string;
  text: string; // HTML that describes the photo
}

/** An interactive piece at the top of a project page. */
export interface ProjectViewer {
  name: ViewerName;
  title: string;
  intro: string;
  text: string; // HTML that tells the same story to people who can't use the viewer
  photos?: SpherePhoto[]; // For the photo-sphere viewer, which starts once for each photo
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
  context?: string; // What the project was for, such as a course. Shown at the top of the project page
  art: string; // Drawing in src/images, shown on the home page and at the top of the project page
  bannerArt?: string; // Replaces the drawing at the top of the project page
  problem?: string[]; // The overview at the top of the project page
  problemImage?: ProjectImage; // Shown beside the overview, or large in its place when there is no overview
  partsTitle?: string; // Heading above the parts, "My contributions" by default
  parts?: string[]; // What Peter did
  model?: { title: string; content: string }; // The math behind the project, as HTML
  decisions: Decision[];
  decisionsImage?: ProjectImage; // Shown beside the decisions
  result?: string[]; // The findings, one bullet each
  future?: string[]; // Ideas for later
  stack: string[];
  repo: string;
  links?: { label: string; url: string }[];
  images?: ProjectImage[]; // Without a viewer, these take its place near the top of the page
  viewer?: ProjectViewer; // Without one, the page shows the images, or the drawing if there are none
}
