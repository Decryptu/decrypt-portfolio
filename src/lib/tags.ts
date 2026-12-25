// Display order for project tags: engineering and product work first, design
// work after. Tags missing from this list are appended alphabetically.
const tagOrder = [
  "Product",
  "Backend",
  "Infra",
  "Security",
  "AI",
  "Frontend",
  "Mobile",
  "Native",
  "Embedded",
  "Reverse Engineering",
  "Open Source",
  "Game",
  "UI/UX",
  "Branding",
  "Content",
  "Print",
] as const;

export const sortTags = (tags: Iterable<string>): string[] =>
  [...new Set(tags)].sort((a, b) => {
    const ia = tagOrder.indexOf(a as (typeof tagOrder)[number]);
    const ib = tagOrder.indexOf(b as (typeof tagOrder)[number]);
    if (ia === -1 && ib === -1) {
      return a.localeCompare(b);
    }
    if (ia === -1) {
      return 1;
    }
    if (ib === -1) {
      return -1;
    }
    return ia - ib;
  });
