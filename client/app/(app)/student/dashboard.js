import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('user').then(data => {
        if(data) setUser(JSON.parse(data));
    });
  }, []);

  return (
    <ScrollView className="flex-1 bg-secondary p-6">
      {/* Welcome Banner */}
      <View className="bg-primary p-6 rounded-2xl shadow-sm mb-6 flex-row justify-between items-center">
        <View>
            <Text className="text-blue-100 text-lg">Welcome back,</Text>
            <Text className="text-white text-2xl font-bold">{user?.name}</Text>
            <Text className="text-accent text-sm font-bold mt-1 uppercase">Student</Text>
        </View>
        <Ionicons name="school" size={48} color="rgba(255,255,255,0.2)" />
      </View>

      <Text className="text-lg font-bold text-dark mb-4">Quick Access</Text>

      <View className="flex-row justify-between mb-4">
        {/* Card Tugas */}
        <TouchableOpacity 
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex-1 mr-2 items-center"
            onPress={() => router.push('/(app)/student/assignments')}
        >
            <View className="bg-blue-100 p-3 rounded-full mb-3">
                <Ionicons name="documents" size={24} color="#1E40AF" />
            </View>
            <Text className="font-bold text-dark">Assignments</Text>
            <Text className="text-gray-400 text-xs text-center mt-1">View & Submit</Text>
        </TouchableOpacity>

        {/* Card Absen */}
        <TouchableOpacity 
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex-1 ml-2 items-center"
            onPress={() => router.push('/(app)/student/attendance')}
        >
            <View className="bg-green-100 p-3 rounded-full mb-3">
                <Ionicons name="finger-print" size={24} color="#059669" />
            </View>
            <Text className="font-bold text-dark">Attendance</Text>
            <Text className="text-gray-400 text-xs text-center mt-1">Check In</Text>
        </TouchableOpacity>
      </View>
      
      {/* Info Widget */}
      <View className="bg-dark p-5 rounded-xl mt-2">
        <Text className="text-white font-bold mb-2">Announcement</Text>
        <Text className="text-gray-400 text-sm">Don't forget to check your deadlines. New tasks have been uploaded by instructors.</Text>
      </View>

    </ScrollView>
  );
}
