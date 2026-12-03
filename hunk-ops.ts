export function splitText(text: string): {
  lines: string[];
  trailingNewline: boolean;
} {
  const trailingNewline = text.endsWith("\n");
  const body = trailingNewline ? text.slice(0, -1) : text;
  return { lines: body ? body.split("\n") : [], trailingNewline };
}

export function hunkReachesEndOfFile(
  newStart: number,
  newCount: number,
  lineCount: number,
): boolean {
  const offset = Math.max(0, newCount === 0 ? newStart : newStart - 1);
  return offset + newCount >= lineCount;
}

export function replaceExactLines(
  text: string,
  start: number,
  count: number,
  expected: string,
  replacement: string,
  replacementCount?: number,
  resultTrailingNewline?: boolean,
): string {
  const source = splitText(text);
  const expectedLines = count === 0 ? [] : expected.split("\n");
  const replacementLines =
    replacementCount !== undefined
      ? replacementCount === 0
        ? []
        : replacement.split("\n")
      : replacement === ""
        ? []
        : replacement.split("\n");
  const offset = Math.max(0, start - 1);
  const actual = source.lines.slice(offset, offset + count);
  if (
    actual.length !== expectedLines.length ||
    actual.some((line, index) => line !== expectedLines[index])
  ) {
    throw new Error(
      `hunk 位置已變動（預期第 ${start} 行內容不同），請重新整理 diff 後再試`,
    );
  }
  const lines = [
    ...source.lines.slice(0, offset),
    ...replacementLines,
    ...source.lines.slice(offset + count),
  ];
  if (lines.length === 0) return "";
  const trailingNewline =
    resultTrailingNewline ?? source.trailingNewline;
  return lines.join("\n") + (trailingNewline ? "\n" : "");
}
