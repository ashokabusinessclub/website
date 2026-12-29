/** Articles in the Monocle series carry its name in their title; listings do not need it. */
export const headline = (title: string) => title.replace(/^Monocle:\s*/i, "");

/** The first ordinary paragraphs of a Markdown body, as plain text. */
export function leadParagraphs(markdown: string, count: number): string[] {
  return markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && !/^(#|>|\||```|!\[|[-*+]\s|\d+[.)]\s|---)/.test(block))
    .slice(0, count)
    .map((block) =>
      block
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/(\*\*|__|\*|`)/g, "")
        .replace(/\s+/g, " "),
    );
}
