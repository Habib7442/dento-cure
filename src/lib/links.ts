/**
 * Section links like "#about" only work on the home page. On other pages
 * (e.g. /gallery) they point to the home page section instead: "/#about".
 */
export function pageHref(href: string, onHome: boolean) {
  return !onHome && href.startsWith("#") ? `/${href}` : href;
}
