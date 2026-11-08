const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad = (n: number) => String(n).padStart(2, '0');

export const formatTime = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`;
};

export const isSameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

export const formatDay = (ms: number) => {
  const now = Date.now();
  if (isSameDay(ms, now)) return 'Hari ini';
  if (isSameDay(ms, now - 86_400_000)) return 'Kemarin';
  const d = new Date(ms);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}`;
};

export const formatDuration = (sec: number) => `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
