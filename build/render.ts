import type { Role } from "../src/content/experience";
import type { Project, ProjectImage, SpherePhoto } from "../src/content/project";
import type { Skill } from "../src/content/skills";
import type { settings as siteSettings } from "../src/content/settings";
import { icons } from "./icons.ts";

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

/** A visible note on text that isn't final, or nothing when it is. */
const renderPlaceholderNote = (isPlaceholder = false, note = "Placeholder text") =>
  isPlaceholder ? `<p class="placeholder-note">${note}</p>` : "";

/** Paragraphs that sit side by side when there is room. */
const renderColumns = (paragraphs: string[]) => `<div class="columns">\n${wrapEach("p", paragraphs)}\n</div>`;

/** Turns a list of links into list items. */
const renderLinks = (links: { label: string; url: string }[]) =>
  links.map(({ label, url }) => `<li><a href="${escapeAttribute(url)}">${label}</a></li>`).join("\n");

/**
 * One project on the home page: a large drawing beside its summary.
 * @param project - The project to show
 * @returns The row's HTML
 */
export function renderProjectRow(project: Project): string {
  return `<article class="project-row">
  <div class="project-row-art">
    <img src="/images/${project.art}" alt="" width="640" height="400" loading="lazy" />
  </div>
  <div class="project-row-text">
    <p class="meta">${project.team}</p>
    <h3>${project.title}</h3>
    ${renderPlaceholderNote(project.isPlaceholder)}
    <p>${project.summary}</p>
    <p class="meta">${project.stack.slice(0, 4).join(", ")}</p>
    <ul class="link-list">
      <li><a class="button" href="/projects/${project.slug}/" aria-label="Explore the project: ${escapeAttribute(project.title)}">Explore the project</a></li>
      <li><a href="${escapeAttribute(project.repo)}" aria-label="${escapeAttribute(project.title)}, code on GitHub">Code on GitHub</a></li>
    </ul>
  </div>
</article>`;
}

/** Writes "2026-06" as "Jun 2026", marked up as a date. */
function renderMonth(month: string): string {
  const name = new Date(`${month}-01T00:00Z`).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  return `<time datetime="${month}">${name}</time>`;
}

/**
 * The photo across from a role.
 * @param role - The role it belongs to
 * @param isPreview - True on the local dev server, which marks where missing photos go
 * @returns The photo's HTML, or nothing
 */
function renderRolePhoto({ title, photo }: Role, isPreview: boolean): string {
  if (!photo) return "";
  if (photo.file) {
    // The shape lets the page keep room for the photo before it loads
    const { width, height } = photo;
    const size = width && height ? `width="${width}" height="${height}" style="--photo-width: ${width}px; --photo-shape: ${width / height}"` : "";
    const source = photo.source
      ? `<figcaption><a href="${escapeAttribute(photo.source.url)}">${photo.source.label}</a></figcaption>`
      : "";
    return `<figure class="role-photo">
    <img src="/images/${photo.file}" alt="${escapeAttribute(photo.alt)}" ${size} loading="lazy" />
    ${source}
  </figure>`;
  }
  return isPreview ? `<p class="role-photo is-missing">Photo for ${title}</p>` : "";
}

/**
 * One entry on the home page's timeline.
 * @param role - The role to show
 * @param isPreview - True on the local dev server
 * @returns The entry's HTML
 */
export function renderRole(role: Role, isPreview: boolean): string {
  const end = role.end ? renderMonth(role.end) : "now";
  return `<li${role.end ? "" : ' class="is-current"'}>
  <div class="role">
    <h3>${role.title}</h3>
    <p class="meta">${role.place}</p>
    ${renderPlaceholderNote(role.isPlaceholder)}
    ${role.text}
  </div>
  <p class="role-dates">${renderMonth(role.start)} to ${end}</p>
  ${renderRolePhoto(role, isPreview)}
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

/**
 * The logo buttons in the home page's opening. Email is left out until it is filled in.
 * @param settings - Contact details and links
 * @returns The buttons as list items
 */
export function renderContactButtons({ email, linkedin, github }: Settings): string {
  const urls = { Email: email && `mailto:${email}`, LinkedIn: linkedin, GitHub: github };
  const names = Object.keys(urls) as (keyof typeof urls)[];
  const buttons = names.filter((name) => urls[name]).map(
    (name) => `<a class="button icon-button" href="${escapeAttribute(urls[name])}" aria-label="${name}" title="${name}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}" /></svg>
  </a>`,
  );
  return wrapEach("li", buttons);
}

/**
 * One tile in the skills honeycomb.
 * @param skill - The skill to show
 * @returns The tile as a list item
 */
export function renderSkill({ name, logo, isDark }: Skill): string {
  // The name is right below the logo, so the logo itself needs no description
  const className = isDark ? ' class="is-dark"' : "";
  return `<li><img${className} src="/images/logos/${logo}.svg" alt="" width="48" height="48" loading="lazy" />${name}</li>`;
}

/** One picture with its caption. An animation is swapped for its still when the visitor prefers reduced motion. */
function renderImage(image: ProjectImage): string {
  const alt = escapeAttribute(image.alt);
  const picture = `<img src="/images/${image.file}" alt="${alt}" width="${image.width}" height="${image.height}" loading="lazy" />`;
  const still = image.still && `<source srcset="/images/${image.still}" media="(prefers-reduced-motion: reduce)" />`;
  // The shape lets pictures in a row share one height
  return `<figure style="--shape: ${(image.width / image.height).toFixed(3)}">
  ${still ? `<picture>${still}${picture}</picture>` : picture}
  ${image.caption && `<figcaption>${image.caption}</figcaption>`}
</figure>`;
}

/** A titled section, or nothing when there is no content for it. */
function renderSection(title: string, content: string, className = ""): string {
  if (!content) return "";
  return `<section${className && ` class="${className}"`}>\n<h2>${title}</h2>\n${content}\n</section>`;
}

/**
 * The overview, with its picture beside it. A picture without any text is shown large instead.
 * @param project - The project to show
 * @returns The section's HTML, or nothing when the project has neither
 */
function renderOverview({ problem, problemImage }: Project): string {
  const image = problemImage ? renderImage(problemImage) : "";
  if (!problem?.length) return image && `<section class="large-picture" aria-label="Overview">\n${image}\n</section>`;
  if (!image) return renderSection("Overview", renderColumns(problem), "overview");
  const text = `<div>\n${wrapEach("p", problem)}\n</div>`;
  return renderSection("Overview", `<div class="beside-image">\n${text}\n${image}\n</div>`, "overview");
}

/** All of a project's pictures, or nothing when it has none. */
function renderGallery(project: Project): string {
  if (!project.images?.length) return "";
  return `<section class="gallery" aria-label="Pictures">\n${project.images.map(renderImage).join("\n")}\n</section>`;
}

/**
 * One 360 photo with its own viewer. Its still picture stays in place until the viewer has loaded.
 * @param photo - The photo to show
 * @param art - The project's art, for a photo without a still
 * @returns The photo's HTML, or a marker that the dev server turns into an empty spot
 */
function renderSpherePhoto({ file, still, place, text }: SpherePhoto, art: string): string {
  if (!file) return "{{missingSpherePhoto}}";
  return `<div class="sphere-photo" data-viewer="photo-sphere" data-photo="${escapeAttribute(file)}" data-place="${escapeAttribute(place)}">
  <h3>${place}</h3>
  <div class="viewer-stage"><img class="project-art" src="/images/${still ?? art}" alt="" width="640" height="400" loading="lazy" /></div>
  <div class="viewer-panel" hidden></div>
  <div class="viewer-text">${text}</div>
</div>`;
}

/**
 * The top of a project page: its viewer, or its pictures, or just its drawing.
 * The drawing stays in place until the viewer has loaded, and for good if it can't.
 * @param project - The project to show
 * @returns The section's HTML
 */
function renderViewer(project: Project): string {
  const art = `<img class="project-art" src="/images/${project.art}" alt="" width="640" height="400" />`;
  if (!project.viewer) return renderGallery(project) || (project.problemImage ? "" : art);
  const { name, title, intro, text, photos } = project.viewer;
  if (photos) {
    return `<section class="viewer" aria-labelledby="viewer-title">
  <h2 id="viewer-title">${title}</h2>
  <p>${intro}</p>
  <div class="viewer-text">${text}</div>
  ${photos.map((photo) => renderSpherePhoto(photo, project.art)).join("\n")}
</section>
<script type="module" src="/viewers/start.ts"></script>`;
  }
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
  // Rows of three when that comes out even, or else rows of two
  const perRow = project.decisions.length % 3 === 0 ? 3 : 2;
  const cards = project.decisions.map(({ title, text }) => `<div>\n<h3>${title}</h3>\n<p>${text}</p>\n</div>`).join("\n");
  const decisions = `<div class="decisions" style="--per-row: ${perRow}">\n${cards}\n</div>`;
  const decisionsImage = project.decisionsImage && renderImage(project.decisionsImage);

  // Two parts are shown as a pair of cards, and more as columns
  const partsClass = project.parts?.length === 2 ? "parts is-pair" : "parts";

  const values: Record<string, string> = {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    bannerArt: project.bannerArt ?? project.art,
    description: escapeAttribute(project.summary),
    team: project.context ? `${project.team} · ${project.context}` : project.team,
    placeholderNote: renderPlaceholderNote(project.isPlaceholder, "All of the text on this page is placeholder text"),
    viewer: renderViewer(project),
    links: renderLinks([{ label: "Code on GitHub", url: project.repo }, ...(project.links ?? [])]),
    stack: wrapEach("li", project.stack),
    overview: renderOverview(project),
    parts: renderSection(project.partsTitle ?? "My contributions", project.parts ? `<ul class="${partsClass}">\n${wrapEach("li", project.parts)}\n</ul>` : ""),
    model: project.model ? renderSection(project.model.title, project.model.content) : "",
    decisions: renderSection("Design Decisions", decisionsImage ? `<div class="decisions-row">\n${decisions}\n${decisionsImage}\n</div>` : decisions),
    result: renderSection("Findings", project.result ? `<ul class="findings">\n${wrapEach("li", project.result)}\n</ul>` : ""),
    future: renderSection("Where it could go next", project.future ? renderColumns(project.future) : ""),
    images: project.viewer ? renderGallery(project) : "", // Already at the top when there is no viewer
    nextSlug: next.slug,
    nextTitle: next.title,
  };

  return template.replace(/\{\{\s*project\.(\w+)\s*\}\}/g, (match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`Unknown placeholder ${match} in src/templates/project.html.`);
    return value;
  });
}
