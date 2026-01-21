import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('user').then(data => {
        if(data) setUser(JSON.parse(data));
    });
  }, []);

  return (
    <ScrollView className="flex-1 bg-secondary p-6">
      {/* Header Card */}
      <View className="bg-primary p-6 rounded-2xl shadow-sm mb-6 flex-row justify-between items-center">
        <View>
            <Text className="text-blue-100 text-lg">Hello Instructor,</Text>
            <Text className="text-white text-2xl font-bold">{user?.name}</Text>
            <Text className="text-accent text-sm font-bold mt-1 uppercase">Teacher Panel</Text>
        </View>
        <Ionicons name="briefcase" size={48} color="rgba(255,255,255,0.2)" />
      </View>

      <Text className="text-lg font-bold text-dark mb-4">Management</Text>

      <View className="flex-row justify-between mb-4">
        <TouchableOpacity 
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex-1 mr-2 items-center"
            onPress={() => router.push('/(app)/instructor/assignments')}
        >
            <View className="bg-orange-100 p-3 rounded-full mb-3">
                <Ionicons name="list" size={24} color="#EA580C" />
            </View>
            <Text className="font-bold text-dark">Manage Tasks</Text>
            <Text className="text-gray-400 text-xs text-center mt-1">Create & Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity 
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex-1 ml-2 items-center"
            onPress={() => router.push('/(app)/instructor/attendance')}
        >
            <View className="bg-purple-100 p-3 rounded-full mb-3">
                <Ionicons name="calendar" size={24} color="#9333EA" />
            </View>
            <Text className="font-bold text-dark">Attendance</Text>
            <Text className="text-gray-400 text-xs text-center mt-1">Check Status</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-lg font-bold text-dark mb-4">Quick Actions</Text>
      
      <TouchableOpacity 
        className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 flex-row items-center"
        onPress={() => router.push('/(app)/instructor/create-assignment')}
      >
        <View className="bg-green-100 p-2 rounded-full mr-3">
            <Ionicons name="add" size={20} color="#16A34A" />
        </View>
        <Text className="font-bold text-dark flex-1">Create New Assignment</Text>
        <Ionicons name="chevron-forward" size={20} color="gray" />
      </TouchableOpacity>

    </ScrollView>
  );
}