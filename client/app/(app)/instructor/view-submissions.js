import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function ViewSubmissions() {
  const router = useRouter();
  const params = useLocalSearchParams(); // assignment_id, title
  const [submissions, setSubmissions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const res = await api.get(`/assignments/${params.id}/submissions`);
      setSubmissions(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchSubmissions().then(() => setRefreshing(false));
  }, []);

  return (
    <View className="flex-1 bg-secondary px-4 pt-6">
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color="#1E40AF" />
        </TouchableOpacity>
        <View className="flex-1">
            <Text className="text-xl font-bold text-dark" numberOfLines={1}>{params.title}</Text>
            <Text className="text-gray-500 text-sm">Student Submissions</Text>
        </View>
      </View>

      <FlatList
        data={submissions}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text className="text-center text-gray-400 mt-10">No submissions yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity 
              className="bg-white p-4 rounded-xl mb-3 shadow-sm border border-gray-100 flex-row justify-between items-center"
              onPress={() => router.push({ pathname: '/(app)/instructor/submission-detail', params: { ...item } })}
          >
            <View className="flex-row items-center flex-1">
                <View className="bg-gray-100 h-10 w-10 rounded-full items-center justify-center mr-3">
                    <Text className="font-bold text-gray-600">{item.student_name ? item.student_name[0] : 'S'}</Text>
                </View>
                <View>
                    <Text className="font-bold text-dark">{item.student_name}</Text>
                    <Text className="text-gray-400 text-xs">{new Date(item.submitted_at).toLocaleDateString()}</Text>
                </View>
            </View>
            
            <View>
                {item.score ? (
                    <View className="bg-green-100 px-3 py-1 rounded-full">
                        <Text className="text-green-700 font-bold">{item.score}</Text>
                    </View>
                ) : (
                    <View className="bg-yellow-100 px-3 py-1 rounded-full">
                        <Text className="text-yellow-700 text-xs font-bold">Needs Grading</Text>
                    </View>
                )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
