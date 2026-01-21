import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function StudentReport() {
  const router = useRouter();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      const res = await api.get(`/assignments/report/${user.id}`);
      setReport(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchReport().then(() => setRefreshing(false));
  }, []);

  const handlePressTask = (item) => {
    // Navigate to detail page
    // Map params to match what submit-assignment expects
    router.push({
        pathname: '/(app)/student/submit-assignment',
        params: {
            id: item.assignment_id,
            title: item.title,
            description: item.description,
            due_date: item.due_date,
            file_path: item.instructor_file // file from instructor
        }
    });
  };

  if (loading) return <View className="flex-1 justify-center items-center"><ActivityIndicator color="#1E40AF" /></View>;

  return (
    <ScrollView 
        className="flex-1 bg-secondary"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View className="bg-primary pt-12 pb-8 px-6 rounded-b-3xl mb-6">
        <Text className="text-white text-3xl font-bold">Academic Report</Text>
        <Text className="text-blue-100 mt-1">Performance Summary</Text>
      </View>

      <View className="px-6 pb-10">
        {/* Stats Grid */}
        <View className="flex-row flex-wrap justify-between mb-6">
            
            {/* Avg Score */}
            <View className="bg-white w-[48%] p-4 rounded-2xl shadow-sm border border-gray-100 mb-4 items-center">
                <View className="bg-blue-50 p-3 rounded-full mb-2">
                    <Ionicons name="school" size={24} color="#1E40AF" />
                </View>
                <Text className="text-3xl font-bold text-dark">{report?.average_score}</Text>
                <Text className="text-gray-500 text-xs uppercase font-bold mt-1">Avg Score</Text>
            </View>

            {/* Attendance */}
            <TouchableOpacity 
                className="bg-white w-[48%] p-4 rounded-2xl shadow-sm border border-gray-100 mb-4 items-center"
                onPress={() => router.push('/(app)/student/attendance-history')}
            >
                <View className="bg-green-50 p-3 rounded-full mb-2">
                    <Ionicons name="calendar" size={24} color="#059669" />
                </View>
                <Text className="text-3xl font-bold text-dark">{report?.present_count}</Text>
                <Text className="text-gray-500 text-xs uppercase font-bold mt-1">Present (View)</Text>
            </TouchableOpacity>

            {/* Tasks Completed */}
            <View className="bg-white w-full p-4 rounded-2xl shadow-sm border border-gray-100 flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <View className="bg-orange-50 p-3 rounded-full mr-4">
                        <Ionicons name="checkmark-done-circle" size={24} color="#EA580C" />
                    </View>
                    <View>
                        <Text className="text-xl font-bold text-dark">{report?.submitted_count} Tasks</Text>
                        <Text className="text-gray-500 text-xs uppercase font-bold">Completed</Text>
                    </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="gray" />
            </View>
        </View>

        {/* Recent Grades */}
        <Text className="text-lg font-bold text-dark mb-4">Recent Graded Tasks</Text>
        {report?.recent_grades.length > 0 ? (
            report.recent_grades.map((item, index) => (
                <TouchableOpacity 
                    key={index} 
                    className="bg-white p-4 rounded-xl mb-3 shadow-sm border border-gray-100 flex-row justify-between items-center"
                    onPress={() => handlePressTask(item)}
                >
                    <View className="flex-1 mr-4">
                        <Text className="font-bold text-dark text-base" numberOfLines={1}>{item.title}</Text>
                        <View className="flex-row items-center mt-1">
                            <Ionicons name="time-outline" size={12} color="gray" />
                            <Text className="text-gray-400 text-xs ml-1">{new Date(item.submitted_at).toLocaleDateString()}</Text>
                        </View>
                        {item.feedback && <Text className="text-gray-500 text-xs italic mt-1" numberOfLines={1}>"{item.feedback}"</Text>}
                    </View>
                    <View className="items-end">
                        <Text className="text-xl font-bold text-primary">{item.score}</Text>
                        <Text className="text-gray-400 text-[10px] mb-1">Points</Text>
                        <Ionicons name="chevron-forward" size={16} color="#1E40AF" />
                    </View>
                </TouchableOpacity>
            ))
        ) : (
            <Text className="text-center text-gray-400 mt-4">No graded tasks yet.</Text>
        )}

      </View>
    </ScrollView>
  );
}