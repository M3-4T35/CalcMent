import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors, fonts } from '../src/theme';

// Composant racine de l'application
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.desk },
          headerShadowVisible: false,
          headerTintColor: colors.ink,
          headerTitleStyle: { fontFamily: fonts.ui, fontWeight: '700', color: colors.graphite },
          contentStyle: { backgroundColor: colors.desk },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'CalcMent', headerShown: false }} />
        <Stack.Screen name="game" options={{ title: 'Entraînement' }} />
      </Stack>
    </>
  );
}
