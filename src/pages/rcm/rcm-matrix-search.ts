export function filterMatrixItems<T>(items: T[], searchTerm: string, fields: Array<(i: T) => string | undefined>): T[] {
  const q = searchTerm.toLowerCase();
  if (!q) return items;
  return items.filter(item => fields.some(f => f(item)?.toLowerCase().includes(q)));
}
