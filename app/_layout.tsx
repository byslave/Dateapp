import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFonts, Caveat_700Bold } from '@expo-google-fonts/caveat';
import { colors } from '@/lib/theme';
import { DemoProvider } from '@/lib/demoStore';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Caveat_700Bold });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <DemoProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen
            name="chat/[id]"
            options={{ headerShown: true, title: 'Sohbet', headerTintColor: colors.primaryDark }}
          />
        </Stack>
      </DemoProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
