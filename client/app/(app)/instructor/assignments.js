import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorAssignments() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userData = await AsyncStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchAssignments(parsedUser.id);
    }
  };

  const fetchAssignments = async (id) => {
    try {
      const res = await api.get(`/assignments/instructor/${id}`);
      setAssignments(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    if (user) fetchAssignments(user.id).then(() => setRefreshing(false));
  }, [user]);

  return (
    <View className="flex-1 bg-secondary px-6 pt-6">
        <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold text-dark">Manage Tasks</Text>
            <TouchableOpacity 
                className="bg-primary px-4 py-2 rounded-lg flex-row items-center shadow-sm"
                onPress={() => router.push('/(app)/instructor/create-assignment')}
            >
                <Ionicons name="add" size={18} color="white" />
                <Text className="text-white ml-1 font-medium">Create New</Text>
            </TouchableOpacity>
        </View>

        <FlatList
          data={assignments}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <TouchableOpacity 
                className="bg-white p-5 rounded-xl mb-3 shadow-sm border border-gray-100 flex-row justify-between items-center"
                onPress={() => router.push({ pathname: '/(app)/instructor/view-submissions', params: { id: item.id, title: item.title } })}
            >
              <View className="flex-1 mr-4">
                  <Text className="text-lg font-bold text-dark mb-1">{item.title}</Text>
                  <Text className="text-xs text-primary font-medium mb-1 uppercase">{item.course_title}</Text>
                  <Text className="text-gray-500 text-sm mb-2" numberOfLines={2}>{item.description}</Text>
                  <View className="flex-row items-center">
                    <Ionicons name="calendar-outline" size={14} color="#666" />
                    <Text className="text-gray-500 text-xs ml-1">Due: {item.due_date ? new Date(item.due_date).toLocaleDateString() : 'No Deadline'}</Text>
                  </View>
              </View>
              <View className="bg-gray-50 p-2 rounded-full">
                <Ionicons name="chevron-forward" size={20} color="#1E40AF" />
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View className="items-center mt-20">
                <Text className="text-gray-400">No assignments created.</Text>
            </View>
          }
        />
    </View>
  );
}
