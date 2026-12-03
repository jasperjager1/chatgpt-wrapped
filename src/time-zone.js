export const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

// Represent a wall clock in the selected zone with UTC fields so calendar
// arithmetic stays independent of the browser zone and DST jumps.
export function calendarIn(timeZone = deviceTimeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
  });
  return value => {
    if ((typeof value !== 'number' && typeof value !== 'string') || value === '') return null;
    const instant = new Date(typeof value === 'number' ? value * 1000 : value);
    if (!Number.isFinite(instant.getTime())) return null;
    const fields = {};
    for (const {type,value} of formatter.formatToParts(instant)) {
      if (type !== 'literal') fields[type] = Number(value);
    }
    return new Date(Date.UTC(fields.year, fields.month - 1, fields.day, fields.hour));
  };
}
