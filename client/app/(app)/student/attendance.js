import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function AttendanceScreen() {
  const router = useRouter();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userData = JSON.parse(await AsyncStorage.getItem('user'));
    setUser(userData);
    fetchSchedules(userData.id);
  };

  const fetchSchedules = async (studentId) => {
    try {
      const res = await api.get(`/attendance/${studentId}`);
      setSchedules(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkAttendance = async (scheduleId) => {
    setLoading(true);
    try {
      await api.post('/attendance/mark', {
        student_id: user.id,
        schedule_id: scheduleId,
        status: 'present'
      });
      Alert.alert('Success', 'You are marked present!');
      fetchSchedules(user.id); // Refresh
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <View className="bg-primary pt-12 pb-6 px-6">
        <View className="flex-row items-center mb-4">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-white">Class Attendance</Text>
        </View>
        <Text className="text-blue-100">Check in to your scheduled classes</Text>
      </View>

      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => {
            const isToday = new Date(item.session_date).toDateString() === new Date().toDateString();
            const isPast = new Date(item.session_date) < new Date();
            
            return (
                <View className="bg-white p-5 rounded-xl mb-4 shadow-sm border border-gray-200">
                    <View className="flex-row justify-between mb-2">
                        <Text className="font-bold text-lg text-dark">{item.session_topic}</Text>
                        <Text className="text-xs font-bold text-primary bg-blue-50 px-2 py-1 rounded">{item.course_title}</Text>
                    </View>
                    
                    <View className="flex-row items-center mb-1">
                        <Ionicons name="calendar" size={16} color="#666" />
                        <Text className="ml-2 text-gray-600">{new Date(item.session_date).toLocaleString()}</Text>
                    </View>
                    <View className="flex-row items-center mb-4">
                        <Ionicons name="location" size={16} color="#666" />
                        <Text className="ml-2 text-gray-600">{item.location}</Text>
                    </View>

                    {item.my_status ? (
                         <View className="bg-green-100 p-3 rounded-lg flex-row items-center justify-center">
                            <Ionicons name="checkmark-circle" size={20} color="green" />
                            <Text className="text-green-800 font-bold ml-2 uppercase">{item.my_status}</Text>
                        </View>
                    ) : (
                        <TouchableOpacity 
                            className={`p-3 rounded-lg flex-row items-center justify-center ${isToday ? 'bg-primary' : 'bg-gray-300'}`}
                            onPress={() => handleMarkAttendance(item.id)}
                            disabled={!isToday || loading}
                        >
                            {loading ? <ActivityIndicator color="white" /> : (
                                <>
                                    <Ionicons name="finger-print" size={20} color="white" />
                                    <Text className="text-white font-bold ml-2">
                                        {isPast ? 'ABSENT (Missed)' : 'MARK PRESENT'}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                </View>
            );
        }}
        ListEmptyComponent={
            <Text className="text-center text-gray-400 mt-10">No schedules available.</Text>
        }
      />
    </View>
  );
}
