export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "business"
  );
}

/** Appends a short random suffix so slugs stay unique without a DB round-trip per attempt. */
export function randomSlugSuffix(): string {
  return Math.random().toString(36).slice(2, 8);
}
