import React, { useState } from 'react';
import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useWindowDimensions, TouchableOpacity } from 'react-native';
import CustomDrawerContent from '../../components/CustomDrawerContent';

export default function AppLayout() {
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;
  const [isMinimized, setIsMinimized] = useState(false);

  // Lebar dinamis: 80px saat mini, 280px saat normal
  const currentDrawerWidth = isMinimized ? 80 : 280;

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} minimized={isMinimized} />}
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#1E40AF', elevation: 0, shadowOpacity: 0 },
        headerTintColor: '#fff',
        drawerType: isLargeScreen ? 'permanent' : 'front',
        drawerStyle: { width: isLargeScreen ? currentDrawerWidth : 280 }, // Terapkan lebar dinamis di sini
        headerTitle: "LMS CourseEdu",
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => setIsMinimized(!isMinimized)} 
            style={{ marginLeft: 15 }}
          >
            <Ionicons name={isMinimized ? "menu" : "chevron-back"} size={24} color="white" />
          </TouchableOpacity>
        ),
      }}
    >
      <Drawer.Screen
        name="instructor"
        options={{
          drawerItemStyle: { display: 'none' },
          headerTitle: "Instructor Dashboard",
        }}
      />
      
      <Drawer.Screen
        name="student"
        options={{
          drawerItemStyle: { display: 'none' },
          headerTitle: "Student Classroom",
        }}
      />
    </Drawer>
  );
}
