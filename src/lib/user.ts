const PLACEHOLDER_USER = { name: "Ada Obi" } as const;

const getInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

export { PLACEHOLDER_USER, getInitials };
