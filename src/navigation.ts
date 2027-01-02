const BOTTOM_MARGIN = 2; // Pixels, since zoomed pages can stop just short of the end

/** Tells whether the page is scrolled to the very bottom. */
function isAtBottom(): boolean {
  return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - BOTTOM_MARGIN;
}

/** Marks the menu link of the section that is on screen. Only the home page has these sections. */
function startNavigation(): void {
  const links = new Map<Element, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>(".site-header nav a").forEach((link) => {
    const section = link.hash && document.querySelector(link.hash);
    if (section) links.set(section, link);
  });

  const contact = document.querySelector("#contact");
  let middleSection: Element | null = null;

  /** Marks one link: contact at the very bottom, otherwise the section in the middle. */
  function markCurrentLink(): void {
    const current = isAtBottom() ? contact : middleSection;
    links.forEach((link, section) => {
      if (section === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  const observer = new IntersectionObserver(
    (changes) => {
      for (const { target, isIntersecting } of changes) {
        if (isIntersecting) middleSection = target;
        else if (middleSection === target) middleSection = null;
      }
      markCurrentLink();
    },
    { rootMargin: "-50% 0px -50% 0px" }, // The section that crosses the middle of the screen
  );
  links.forEach((_, section) => observer.observe(section));

  // The contact bar is too short to reach the middle, so watch for the bottom too
  window.addEventListener("scroll", markCurrentLink, { passive: true });
  window.addEventListener("resize", markCurrentLink);
}

startNavigation();
