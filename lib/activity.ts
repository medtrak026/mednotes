// Reading time (total and per day) and active days, shown on the Analytics tab.
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOTAL_KEY = 'mednotes_reading_time_v1';
const DAYS_KEY = 'mednotes_activity_days_v1';
const DAILY_KEY = 'mednotes_daily_seconds_v1';

let queue: Promise<unknown> = Promise.resolve();
let markedDay = '';
const run = (job: () => Promise<void>) => { queue = queue.then(job).catch(() => {}); };
const read = async (key: string, empty: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? empty);

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function addReadingSeconds(seconds: number) {
  if (seconds <= 0) return;
  const key = dayKey();
  run(async () => {
    const total = Number(await AsyncStorage.getItem(TOTAL_KEY)) || 0;
    await AsyncStorage.setItem(TOTAL_KEY, String(total + seconds));
    const daily: Record<string, number> = await read(DAILY_KEY, '{}');
    daily[key] = (daily[key] ?? 0) + seconds;
    await AsyncStorage.setItem(DAILY_KEY, JSON.stringify(Object.fromEntries(Object.entries(daily).sort().slice(-400))));
  });
}

export function markActiveDay() {
  const key = dayKey();
  if (key === markedDay) return;
  markedDay = key;
  run(async () => {
    const days: string[] = await read(DAYS_KEY, '[]');
    if (!days.includes(key)) await AsyncStorage.setItem(DAYS_KEY, JSON.stringify([...days, key].slice(-400)));
  });
}

// Waits for any save still in progress, so the numbers are current.
export async function readActivity() {
  await queue;
  return {
    total: Number(await AsyncStorage.getItem(TOTAL_KEY)) || 0,
    days: (await read(DAYS_KEY, '[]')) as string[],
    daily: (await read(DAILY_KEY, '{}')) as Record<string, number>,
  };
}
