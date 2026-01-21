import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function StudentAssignments() {
  const router = useRouter();
  const [assignments, setAssignments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const user = JSON.parse(await AsyncStorage.getItem('user'));
      const res = await api.get(`/assignments/student-list/${user.id}`);
      setAssignments(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchAssignments().then(() => setRefreshing(false));
  }, []);

  return (
    <View className="flex-1 bg-secondary px-4 pt-6">
      <View className="flex-row items-center mb-6 px-2">
          <View className="bg-primary p-2 rounded-lg mr-3">
            <Ionicons name="document-text" size={24} color="white" />
          </View>
          <View>
            <Text className="text-2xl font-bold text-dark">My Assignments</Text>
            <Text className="text-gray-500 text-xs">View and submit your tasks</Text>
          </View>
      </View>

      <FlatList
        data={assignments}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TouchableOpacity 
              className={`bg-white p-5 rounded-2xl mb-4 shadow-sm border ${item.submission_id ? 'border-green-100' : 'border-gray-100'}`}
              onPress={() => router.push({ pathname: '/(app)/student/submit-assignment', params: { ...item } })}
          >
            <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1 mr-2">
                    <Text className="text-xs text-primary font-bold uppercase mb-1">{item.course_title}</Text>
                    <Text className="text-lg font-bold text-dark" numberOfLines={1}>{item.title}</Text>
                </View>
                {item.submission_id ? (
                    <View className="bg-green-100 px-3 py-1 rounded-full flex-row items-center">
                        <Ionicons name="checkmark-circle" size={12} color="#059669" />
                        <Text className="text-green-700 text-[10px] font-bold ml-1">Submitted</Text>
                    </View>
                ) : (
                    <View className="bg-orange-100 px-3 py-1 rounded-full">
                        <Text className="text-orange-700 text-[10px] font-bold">Pending</Text>
                    </View>
                )}
            </View>

            <Text className="text-gray-500 text-sm mb-4" numberOfLines={2}>{item.description}</Text>
            
            <View className="flex-row justify-between items-center border-t border-gray-50 pt-3">
                <View className="flex-row items-center">
                    <Ionicons name="person-circle-outline" size={16} color="gray" />
                    <Text className="text-gray-500 text-xs ml-1">{item.instructor_name}</Text>
                </View>
                <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={16} color={item.submission_id ? "gray" : "#EF4444"} />
                    <Text className={`text-xs ml-1 font-medium ${item.submission_id ? 'text-gray-500' : 'text-red-500'}`}>
                        {new Date(item.due_date).toLocaleDateString()}
                    </Text>
                </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text className="text-center text-gray-400 mt-10">No assignments found.</Text>}
      />
    </View>
  );
}