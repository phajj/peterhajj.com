import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { runnerImport, type Plugin } from "vite";
import type { Role } from "../src/content/experience";
import type { Project } from "../src/content/project";
import type { Skill } from "../src/content/skills";
import { renderContactButtons, renderContactLinks, renderProjectRow, renderProjectPage, renderRole, renderSkill, type Settings } from "./render.ts";

const SOURCE = resolve(import.meta.dirname, "../src");
const PROJECT_CONTENT = join(SOURCE, "content/projects");
const TEMPLATES = join(SOURCE, "templates");
const GENERATED = join(SOURCE, "projects"); // Written by this file and ignored by git

/** Fields that every project file must fill in. */
const REQUIRED_FIELDS = [
  "slug", "order", "title", "summary", "team", "art", "decisions", "stack", "repo",
] as const;

/**
 * Reads one TypeScript content file.
 * @param path - Full path of the file
 * @returns The file's exports
 */
async function importContent<T>(path: string): Promise<T> {
  const { module } = await runnerImport<T>(path);
  return module;
}

/**
 * Stops the build when a project file is missing something.
 * @param project - The project to check
 * @param file - The project's file name, for the error message
 */
function checkProject(project: Project, file: string): void {
  for (const field of REQUIRED_FIELDS) {
    const value = project?.[field];
    const isEmpty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
    if (isEmpty) throw new Error(`src/content/projects/${file} is missing "${field}". Add it and build again.`);
  }

  // Every drawing and picture has to exist
  const spherePhotos = project.viewer?.photos ?? [];
  const pictures = [...(project.images ?? []), project.problemImage ?? [], project.decisionsImage ?? []].flat();
  const stills = [...pictures, ...spherePhotos].flatMap((picture) => picture.still ?? []);
  const spheres = spherePhotos.flatMap((photo) => (photo.file ? `360/${photo.file}` : []));
  const images = [project.art, project.bannerArt ?? [], ...pictures.map((picture) => picture.file), ...stills, ...spheres].flat();
  for (const image of images) {
    if (!existsSync(join(SOURCE, "images", image)))
      throw new Error(`src/content/projects/${file} uses "${image}", which is not in src/images.`);
  }
}

/**
 * Loads the roles, newest first, and stops the build when a photo is missing or has no description.
 * @returns The roles
 */
async function loadExperience(): Promise<Role[]> {
  const { experience } = await importContent<{ experience: Role[] }>(join(SOURCE, "content/experience.ts"));
  for (const { title, photo } of experience) {
    if (!photo?.file) continue;
    if (!existsSync(join(SOURCE, "images", photo.file)))
      throw new Error(`"${title}" in src/content/experience.ts uses "${photo.file}", which is not in src/images.`);
    if (!photo.alt) throw new Error(`The photo for "${title}" in src/content/experience.ts needs an "alt" description.`);
  }
  return experience.sort((a, b) => b.start.localeCompare(a.start));
}

/**
 * Loads the skills, and stops the build when a logo is missing.
 * @returns The skills, in display order
 */
async function loadSkills(): Promise<Skill[]> {
  const { skills } = await importContent<{ skills: Skill[] }>(join(SOURCE, "content/skills.ts"));
  for (const { name, logo } of skills) {
    if (!existsSync(join(SOURCE, "images/logos", `${logo}.svg`)))
      throw new Error(`"${name}" in src/content/skills.ts needs src/images/logos/${logo}.svg. Get it from https://devicon.dev.`);
  }
  return skills;
}

/**
 * Loads every project file, checked and in display order.
 * @returns The projects
 */
async function loadProjects(): Promise<Project[]> {
  const files = readdirSync(PROJECT_CONTENT).filter((file) => file.endsWith(".ts"));
  const projects: Project[] = [];
  for (const file of files) {
    const { default: project } = await importContent<{ default: Project }>(join(PROJECT_CONTENT, file));
    checkProject(project, file);
    if (projects.some((other) => other.slug === project.slug))
      throw new Error(`src/content/projects/${file} reuses the slug "${project.slug}". Give it its own.`);
    projects.push(project);
  }
  return projects.sort((a, b) => a.order - b.order);
}

/**
 * Writes one HTML page per project, for Vite to build like any other page.
 * @param projects - The projects, in display order
 */
function writeProjectPages(projects: Project[]): void {
  const template = readFileSync(join(TEMPLATES, "project.html"), "utf8");
  rmSync(GENERATED, { recursive: true, force: true }); // Clears pages of projects that were removed
  projects.forEach((project, index) => {
    const next = projects[(index + 1) % projects.length]!;
    const folder = join(GENERATED, project.slug);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, "index.html"), renderProjectPage(template, project, next));
  });
}

/**
 * Fills the {{name}} placeholders and {{> file }} pieces that any page can use.
 * @param html - The page
 * @param settings - Contact details and links
 * @param projects - The projects, in display order
 * @param experience - The roles, newest first
 * @param skills - The skills, in display order
 * @param isPreview - True on the local dev server
 * @returns The finished page
 */
function fillPlaceholders(
  html: string,
  settings: Settings,
  projects: Project[],
  experience: Role[],
  skills: Skill[],
  isPreview: boolean,
): string {
  const values: Record<string, string> = {
    projects: projects.map(renderProjectRow).join("\n"),
    experience: experience.map((role) => renderRole(role, isPreview)).join("\n"),
    skills: skills.map(renderSkill).join("\n"),
    contactLinks: renderContactLinks(settings),
    contactButtons: renderContactButtons(settings),
    missingSpherePhoto: isPreview ? `<p class="sphere-photo is-missing">Room for another 360 photo</p>` : "",
    name: settings.name,
    year: String(new Date().getFullYear()), // Moves on with the first build of a new year
    siteUrl: settings.siteUrl,
  };

  // Shared pieces go in first, since they contain placeholders of their own
  const withPieces = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_match, name: string) =>
    readFileSync(join(TEMPLATES, `${name}.html`), "utf8"),
  );
  return withPieces.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`Unknown placeholder ${match}. Add it to build/site-pages.ts.`);
    return value;
  });
}

/**
 * Lists every page for search engines.
 * @param siteUrl - The site's address, without a slash at the end
 * @param projects - The projects, in display order
 * @returns The sitemap's XML
 */
function renderSitemap(siteUrl: string, projects: Project[]): string {
  const pages = ["/", ...projects.map((project) => `/projects/${project.slug}/`)];
  const entries = pages.map((page) => `  <url><loc>${siteUrl}${page}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

/**
 * Vite plugin that turns the content files into pages.
 * @returns The plugin
 */
export async function sitePages(): Promise<Plugin> {
  let settings: Settings;
  let projects: Project[];
  let experience: Role[];
  let skills: Skill[];

  /** Reads the content again and rewrites the project pages. */
  async function refresh(): Promise<void> {
    settings = (await importContent<{ settings: Settings }>(join(SOURCE, "content/settings.ts"))).settings;
    experience = await loadExperience();
    skills = await loadSkills();
    projects = await loadProjects();
    writeProjectPages(projects);
  }

  await refresh(); // Has to finish before Vite looks for the pages to build

  return {
    name: "site-pages",
    config: () => ({
      build: {
        rollupOptions: {
          input: [
            join(SOURCE, "index.html"),
            join(SOURCE, "404.html"),
            ...projects.map((project) => join(GENERATED, project.slug, "index.html")),
          ],
        },
      },
    }),
    transformIndexHtml: {
      order: "pre",
      handler: (html, { server }) => fillPlaceholders(html, settings, projects, experience, skills, Boolean(server)),
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(settings.siteUrl, projects) });
    },
    configureServer(server) {
      // Rebuild the pages when a content file or template is saved
      server.watcher.on("all", async (_event, path) => {
        const isSource = path.startsWith(join(SOURCE, "content")) || path.startsWith(TEMPLATES);
        if (!isSource) return;
        try {
          await refresh();
          server.ws.send({ type: "full-reload" });
        } catch (error) {
          server.config.logger.error(String(error));
        }
      });
    },
  };
}
