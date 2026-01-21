import { Stack } from 'expo-router';

export default function InstructorStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="assignments" />
      <Stack.Screen name="attendance" />
      <Stack.Screen name="view-submissions" />
      <Stack.Screen name="submission-detail" />
      <Stack.Screen name="create-assignment" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
