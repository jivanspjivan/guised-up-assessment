const units = [
  { seconds: 31_536_000, label: 'y' },
  { seconds: 2_592_000, label: 'mo' },
  { seconds: 604_800, label: 'w' },
  { seconds: 86_400, label: 'd' },
  { seconds: 3_600, label: 'h' },
  { seconds: 60, label: 'm' },
] as const;

export function timeAgo(value: string): string {
  const timestamp = new Date(value).getTime();

  if (Number.isNaN(timestamp)) {
    return 'Recently';
  }

  const elapsed = Math.max(Math.floor((Date.now() - timestamp) / 1000), 0);

  for (const unit of units) {
    if (elapsed >= unit.seconds) {
      return `${Math.floor(elapsed / unit.seconds)}${unit.label}`;
    }
  }

  return 'now';
}
