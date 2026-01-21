import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function AttendanceHistory() {
  const router = useRouter();
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCalendarData();
  }, []);

  const fetchCalendarData = async () => {
    try {
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      const res = await api.get(`/attendance/calendar/${user.id}`);
      const apiData = res.data; // { '2026-01-18': 'present', '2026-01-19': 'absent' }

      const markers = {};
      
      // 1. Mark Present/Absent from API
      Object.keys(apiData).forEach(date => {
        if (apiData[date] === 'present') {
            markers[date] = { selected: true, selectedColor: '#16A34A', type: 'present' }; // Green
        } else {
            markers[date] = { selected: true, selectedColor: '#DC2626', type: 'absent' }; // Red
        }
      });

      // 2. Disable Sundays (Visual only for current month mostly, simplistic approach)
      // Note: react-native-calendars doesn't have a simple "disable all sundays" prop without marking specific dates
      // We will handle Sunday styling via 'dayComponent' or just let them be selectable but ignored visually if no data.
      // For simplicity here, we rely on the specific dates returned. If it's Sunday, we can override.
      
      setMarkedDates(markers);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <View className="flex-1 justify-center items-center"><ActivityIndicator color="#1E40AF" /></View>;

  return (
    <View className="flex-1 bg-white">
      <View className="bg-primary pt-12 pb-6 px-6 rounded-b-3xl mb-6">
        <View className="flex-row items-center mb-4">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-white">Attendance History</Text>
        </View>
        <Text className="text-blue-100">Green: Present, Red: Absent (Alpha)</Text>
      </View>

      <View className="px-4">
        <Calendar
            // Styling
            theme={{
                backgroundColor: '#ffffff',
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#b6c1cd',
                selectedDayBackgroundColor: '#00adf5',
                selectedDayTextColor: '#ffffff',
                todayTextColor: '#00adf5',
                dayTextColor: '#2d4150',
                textDisabledColor: '#d9e1e8',
                arrowColor: '#1E40AF',
                monthTextColor: '#1E40AF',
                indicatorColor: 'blue',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '300',
                textDayFontSize: 16,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 16
            }}
            
            // Data
            markedDates={markedDates}
            
            // Disable Sundays manually in render logic (optional advanced) or just show markers
            firstDay={1} // Start on Monday
            enableSwipeMonths={true}
        />

        <View className="mt-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <Text className="font-bold text-dark mb-4 text-lg">Legend</Text>
            
            <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-full bg-green-600 mr-3" />
                <Text className="text-gray-600">Present (Hadir)</Text>
            </View>
            <View className="flex-row items-center mb-2">
                <View className="w-4 h-4 rounded-full bg-red-600 mr-3" />
                <Text className="text-gray-600">Absent (Alpha)</Text>
            </View>
            <View className="flex-row items-center">
                <View className="w-4 h-4 rounded-full bg-white border border-gray-300 mr-3" />
                <Text className="text-gray-400">No Schedule / Sunday</Text>
            </View>
        </View>
      </View>
    </View>
  );
}
