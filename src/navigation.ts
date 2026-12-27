/** Marks the menu link of the section that is on screen. Only the home page has these sections. */
function startNavigation(): void {
  const links = new Map<Element, HTMLAnchorElement>();
  document.querySelectorAll<HTMLAnchorElement>(".site-header nav a").forEach((link) => {
    const section = link.hash && document.querySelector(link.hash);
    if (section) links.set(section, link);
  });

  const observer = new IntersectionObserver(
    (changes) => {
      for (const { target, isIntersecting } of changes) {
        if (isIntersecting) links.get(target)?.setAttribute("aria-current", "true");
        else links.get(target)?.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-50% 0px -50% 0px" }, // The section that crosses the middle of the screen
  );
  links.forEach((_, section) => observer.observe(section));
}

startNavigation();
