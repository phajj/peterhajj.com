import type { Project, ProjectImage } from "../src/content/project";
import type { settings as siteSettings } from "../src/content/settings";

export type Settings = typeof siteSettings;

/**
 * Makes plain text safe inside an HTML attribute.
 * @param text - Plain text
 * @returns The escaped text
 */
export function escapeAttribute(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Wraps each piece of text in a tag. */
const wrapEach = (tag: string, items: string[]) => items.map((item) => `<${tag}>${item}</${tag}>`).join("\n");

/** Turns a list of links into list items. */
const renderLinks = (links: { label: string; url: string }[]) =>
  links.map(({ label, url }) => `<li><a href="${escapeAttribute(url)}">${label}</a></li>`).join("\n");

/**
 * One project on the home page.
 * @param project - The project to show
 * @returns The card's HTML
 */
export function renderProjectCard(project: Project): string {
  return `<li class="card">
  <img class="card-art" src="/images/${project.art}" alt="" width="640" height="400" />
  <div class="card-text">
    <h3><a href="/projects/${project.slug}/">${project.title}</a></h3>
    <p>${project.summary}</p>
    <p class="meta">${project.team} · ${project.stack.slice(0, 4).join(", ")}</p>
  </div>
</li>`;
}

/**
 * The contact links. Email and resume are left out until they are filled in.
 * @param settings - Contact details and links
 * @returns The links as list items
 */
export function renderContactLinks(settings: Settings): string {
  const links: { label: string; url: string }[] = [];
  if (settings.email) links.push({ label: "Email", url: `mailto:${settings.email}` });
  links.push({ label: "LinkedIn", url: settings.linkedin }, { label: "GitHub", url: settings.github });
  if (settings.resumeDocId) {
    const doc = `https://docs.google.com/document/d/${settings.resumeDocId}`;
    links.push({ label: "Resume", url: `${doc}/view` });
    links.push({ label: "Resume (PDF)", url: `${doc}/export?format=pdf` }); // Always the latest version
  }
  return renderLinks(links);
}

/** One picture with its caption. */
function renderImage(image: ProjectImage): string {
  const alt = escapeAttribute(image.alt);
  return `<figure>
  <img src="/images/${image.file}" alt="${alt}" width="${image.width}" height="${image.height}" loading="lazy" />
  <figcaption>${image.caption}</figcaption>
</figure>`;
}

/** A titled section, or nothing when there is no content for it. */
function renderSection(title: string, content: string): string {
  if (!content) return "";
  return `<section>\n<h2>${title}</h2>\n${content}\n</section>`;
}

/**
 * The top of a project page: its viewer, or just its drawing.
 * The drawing stays in place until the viewer has loaded, and for good if it can't.
 * @param project - The project to show
 * @returns The section's HTML
 */
function renderViewer(project: Project): string {
  const art = `<img class="project-art" src="/images/${project.art}" alt="" width="640" height="400" />`;
  if (!project.viewer) return art;
  const { name, title, intro, text } = project.viewer;
  return `<section class="viewer" data-viewer="${name}" aria-labelledby="viewer-title">
  <h2 id="viewer-title">${title}</h2>
  <p>${intro}</p>
  <div class="viewer-stage">${art}</div>
  <div class="viewer-panel" hidden></div>
  <div class="viewer-text">${text}</div>
</section>
<script type="module" src="/viewers/start.ts"></script>`;
}

/**
 * Fills the project template with one project.
 * @param template - Contents of src/templates/project.html
 * @param project - The project to show
 * @param next - The project to link to at the bottom
 * @returns The page's HTML, with the shared placeholders still in it
 */
export function renderProjectPage(template: string, project: Project, next: Project): string {
  const decisions = project.decisions.map(({ title, text }) => `<h3>${title}</h3>\n<p>${text}</p>`).join("\n");
  const images = (project.images ?? []).map(renderImage).join("\n");

  const values: Record<string, string> = {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    description: escapeAttribute(project.summary),
    team: project.team,
    viewer: renderViewer(project),
    links: renderLinks([{ label: "Code on GitHub", url: project.repo }, ...(project.links ?? [])]),
    stack: wrapEach("li", project.stack),
    problem: renderSection("The problem", wrapEach("p", project.problem)),
    parts: renderSection("What I did", `<ul>\n${wrapEach("li", project.parts)}\n</ul>`),
    decisions: renderSection("Decisions worth explaining", decisions),
    result: renderSection("What we found", wrapEach("p", project.result ?? [])),
    images: images && `<section class="gallery" aria-label="Pictures">\n${images}\n</section>`,
    nextSlug: next.slug,
    nextTitle: next.title,
  };

  return template.replace(/\{\{\s*project\.(\w+)\s*\}\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`Unknown placeholder ${match} in src/templates/project.html.`);
    return value;
  });
}
