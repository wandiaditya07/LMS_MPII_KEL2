import { Stack } from 'expo-router';

export default function StudentStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="assignments" />
      <Stack.Screen name="submit-assignment" />
      <Stack.Screen name="attendance" /> 
      <Stack.Screen name="report" />
      <Stack.Screen name="attendance-history" />
    </Stack>
  );
}