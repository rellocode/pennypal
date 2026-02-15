/** Date helpers for PennyPal */

export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function weekStart(): string {
  const d = new Date();
  const day = d.getDay(); // 0=Sun
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  return new Date(d.getFullYear(), d.getMonth(), diff).toISOString().split('T')[0];
}

export function weekEnd(): string {
  const ws = new Date(weekStart() + 'T00:00:00');
  ws.setDate(ws.getDate() + 6);
  return ws.toISOString().split('T')[0];
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date(today() + 'T00:00:00');
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function nextPayday(): string {
  const d = new Date();
  const daysToFri = (5 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + daysToFri);
  return d.toISOString().split('T')[0];
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/** Parse natural language dates: "today", "yesterday", "last friday" → YYYY-MM-DD */
export function parseNaturalDate(text: string): string {
  const lower = text.toLowerCase().trim();
  if (lower === 'today' || lower === '') return today();
  if (lower === 'yesterday') return addDays(today(), -1);

  const dayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const lastMatch = lower.match(/last\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/);
  if (lastMatch) {
    const targetDay = dayNames.indexOf(lastMatch[1]);
    const currentDay = new Date().getDay();
    let diff = currentDay - targetDay;
    if (diff <= 0) diff += 7;
    return addDays(today(), -diff);
  }

  for (let i = 0; i < dayNames.length; i++) {
    if (lower === dayNames[i]) {
      const currentDay = new Date().getDay();
      let diff = currentDay - i;
      if (diff <= 0) diff += 7;
      return addDays(today(), -diff);
    }
  }

  return today();
}
