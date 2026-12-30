/** "1 item", "3 items" */
export function countText(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
