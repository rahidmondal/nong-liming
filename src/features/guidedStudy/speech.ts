export function speechVariants(thai: string): string[] {
  return thai
    .split(' / ')
    .map(part => part.replaceAll('…', ' ').replace(/\s+/g, ' ').trim())
    .filter(part => /[ก-ฮ๐-๙]/.test(part) && !/[–◌]/.test(part));
}
