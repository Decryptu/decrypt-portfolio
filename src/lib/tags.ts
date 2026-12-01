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
  "Open Source",
  "Game",
  "UI/UX",
  "Branding",
  "Content",
  "Print",
  "NFT",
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

// Long labels used in page titles
export const tagLabels: Record<string, string> = {
  AI: "AI Tooling",
  Backend: "Backend",
  Embedded: "Embedded Systems",
  Frontend: "Web Development",
  Game: "Game Development",
  Infra: "Infrastructure",
  Mobile: "Mobile App",
  NFT: "NFT Art",
  Native: "Native App",
  Print: "Print Design",
  Product: "Product Engineering",
  Security: "Security",
  "UI/UX": "UI/UX Design",
};
