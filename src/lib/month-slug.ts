const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

export function getMonthSlug(month: number, year: number): string {
  return `${MONTH_NAMES[month - 1]}-${year}`;
}

export function parseMonthSlug(slug: string): { month: number; year: number } | null {
  const parts = slug.split('-');
  if (parts.length !== 2) return null;
  const monthIndex = MONTH_NAMES.indexOf(parts[0].toLowerCase());
  const year = parseInt(parts[1]);
  if (monthIndex === -1 || isNaN(year)) return null;
  return { month: monthIndex + 1, year };
}
