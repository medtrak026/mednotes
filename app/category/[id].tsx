import { Redirect, useLocalSearchParams } from 'expo-router';
// Old address, kept so any old link still works. You can delete this file.
export default function OldCategory() { const { id } = useLocalSearchParams<{ id: string }>(); return <Redirect href={`/section/${id}`} />; }
