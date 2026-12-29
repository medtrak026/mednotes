import { Redirect, useLocalSearchParams } from 'expo-router';
// Old address, kept so any old link still works. You can delete this file.
export default function OldYear() { const { year } = useLocalSearchParams<{ year: string }>(); return <Redirect href={`/section/medicine-medicine-surgery-year-${year}`} />; }
