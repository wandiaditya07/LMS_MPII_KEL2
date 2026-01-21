import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CustomDrawerContent(props) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isMinimized = props.minimized;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace('/');
  };

  if (loading) return <View className="flex-1 justify-center items-center"><ActivityIndicator color="#1E40AF" /></View>;

  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';

  const drawerItemStyle = {
    paddingVertical: 4,
    marginVertical: 2,
    justifyContent: isMinimized ? 'center' : 'flex-start',
    marginLeft: isMinimized ? 0 : 8,
    marginRight: isMinimized ? 0 : 8,
    borderRadius: 8,
  };

  return (
    <View className="flex-1 bg-white border-r border-gray-200">
      
      {/* 
         SIDEBAR HEADER 
         Perbaikan: Padding dikurangi agar tidak kegedean wrapper-nya.
         Jarak logo ke nama diperkecil.
      */}
      {!isMinimized ? (
        <View className="bg-primary items-center justify-center pt-10 pb-6 px-4">
          <Image 
            source={require('../assets/logo_white.png')} 
            style={{ 
              width: 120, // Logo tetap besar tapi pas
              height: 120, 
              resizeMode: 'contain',
              marginBottom: 10 // Jarak didekatkan ke nama
            }}
          />
          <View className="items-center w-full">
            <Text className="text-white font-bold text-lg text-center w-full" numberOfLines={1}>
              {user?.name || 'User'}
            </Text>
            <Text className="text-yellow-600 text-xs font-bold uppercase tracking-widest mt-1">
              {user?.role || 'Guest'}
            </Text>
          </View>
        </View>
      ) : (
        // Spacer saat mini agar ikon paling atas aman
        <View className="h-6 bg-white" />
      )}

      {/* MENU ITEM */}
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 10 }}>
        
        {/* --- TEACHER MENU --- */}
        {isTeacher && (
          <View>
            {!isMinimized && (
                <Text className="px-6 mb-2 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                    Management
                </Text>
            )}
            
            <DrawerItem
              label={isMinimized ? () => null : "Dashboard"}
              icon={({ color }) => <Ionicons name="grid-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/instructor/dashboard')}
              focused={pathname.includes('/instructor/dashboard')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />
            
            <DrawerItem
              label={isMinimized ? () => null : "Tasks"}
              icon={({ color }) => <Ionicons name="list-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/instructor/assignments')}
              focused={pathname.includes('/instructor/assignments')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />

             <DrawerItem
              label={isMinimized ? () => null : "Create"}
              icon={({ color }) => <Ionicons name="add-circle-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/instructor/create-assignment')}
              focused={pathname.includes('create-assignment')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />

            <DrawerItem
              label={isMinimized ? () => null : "Attendance"}
              icon={({ color }) => <Ionicons name="calendar-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/instructor/attendance')}
              focused={pathname.includes('/instructor/attendance')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />
          </View>
        )}

        {/* --- STUDENT MENU --- */}
        {isStudent && (
          <View>
            {!isMinimized && (
                <Text className="px-6 mb-2 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                    Academic
                </Text>
            )}

            <DrawerItem
              label={isMinimized ? () => null : "Dashboard"}
              icon={({ color }) => <Ionicons name="home-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/student/dashboard')}
              focused={pathname.includes('/student/dashboard')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />

            <DrawerItem
              label={isMinimized ? () => null : "Assignments"}
              icon={({ color }) => <Ionicons name="documents-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/student/assignments')}
              focused={pathname.includes('/student/assignments') || pathname.includes('submit-assignment')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />

            <DrawerItem
              label={isMinimized ? () => null : "Attendance"}
              icon={({ color }) => <Ionicons name="calendar-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/student/attendance')}
              focused={pathname.includes('/student/attendance')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />

            <DrawerItem
              label={isMinimized ? () => null : "Report"}
              icon={({ color }) => <Ionicons name="stats-chart-outline" size={24} color={color} />}
              onPress={() => router.push('/(app)/student/report')}
              focused={pathname.includes('/student/report')}
              activeTintColor="#1E40AF"
              inactiveTintColor="#64748B"
              style={drawerItemStyle}
            />
          </View>
        )}

      </DrawerContentScrollView>

      <View className="p-2 border-t border-gray-100">
        <TouchableOpacity 
            onPress={handleLogout} 
            className={`flex-row items-center rounded-xl transition-all ${isMinimized ? 'justify-center py-4' : 'bg-red-50 p-3'}`}
        >
          <Ionicons name="log-out-outline" size={24} color="#DC2626" />
          {!isMinimized && <Text className="text-red-600 font-bold ml-3 text-sm">Logout</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}