import { Redirect } from 'expo-router';
import { useDemo } from '@/lib/demoStore';
import { DEMO_MODE } from '@/lib/mockData';

export default function Index() {
  const { onboarded } = useDemo();

  if (DEMO_MODE) {
    if (!onboarded) return <Redirect href="/onboarding" />;
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
