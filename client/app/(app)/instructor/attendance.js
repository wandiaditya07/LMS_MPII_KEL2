import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function InstructorAttendance() {
  const router = useRouter();
  const [schedules, setSchedules] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal State for viewing specific attendees
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const user = JSON.parse(await AsyncStorage.getItem('user'));
    fetchSchedules(user.id);
  };

  const fetchSchedules = async (teacherId) => {
    try {
      const res = await api.get(`/attendance/instructor/${teacherId}`);
      setSchedules(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAttendees = async (scheduleId) => {
    try {
      const res = await api.get(`/attendance/schedule/${scheduleId}`);
      setAttendees(res.data);
      setModalVisible(true);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadData().then(() => setRefreshing(false));
  }, []);

  return (
    <View className="flex-1 bg-secondary px-4 pt-6">
      <View className="flex-row items-center mb-6">
          <Ionicons name="calendar" size={28} color="#1E40AF" />
          <Text className="text-2xl font-bold text-dark ml-2">Class Attendance</Text>
      </View>

      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TouchableOpacity 
              className="bg-white p-5 rounded-xl mb-3 shadow-sm border border-gray-100"
              onPress={() => {
                  setSelectedSchedule(item);
                  fetchAttendees(item.id);
              }}
          >
            <View className="flex-row justify-between items-start mb-2">
                <Text className="text-lg font-bold text-dark flex-1 mr-2">{item.session_topic}</Text>
                <View className="bg-blue-100 px-2 py-1 rounded">
                    <Text className="text-primary text-xs font-bold">{item.course_title}</Text>
                </View>
            </View>
            <View className="flex-row items-center mb-2">
                 <Ionicons name="time-outline" size={16} color="gray" />
                 <Text className="text-gray-500 text-sm ml-1">{new Date(item.session_date).toLocaleString()}</Text>
            </View>
            <View className="flex-row justify-between items-center mt-2 border-t border-gray-100 pt-2">
                <Text className="text-gray-500 text-sm">{item.location}</Text>
                <View className="flex-row items-center">
                    <Ionicons name="people" size={16} color="#1E40AF" />
                    <Text className="text-primary font-bold ml-1">{item.present_count} Present</Text>
                </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Modal Detail Attendees */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white rounded-t-3xl h-3/4 p-6">
                <View className="flex-row justify-between items-center mb-4">
                    <Text className="text-xl font-bold text-dark w-3/4" numberOfLines={1}>
                        {selectedSchedule?.session_topic}
                    </Text>
                    <TouchableOpacity onPress={() => setModalVisible(false)} className="bg-gray-200 p-2 rounded-full">
                        <Ionicons name="close" size={24} color="black" />
                    </TouchableOpacity>
                </View>
                
                <FlatList 
                    data={attendees}
                    keyExtractor={(item, index) => index.toString()}
                    ListEmptyComponent={<Text className="text-center text-gray-400 mt-10">No attendees recorded.</Text>}
                    renderItem={({ item }) => (
                        <View className="flex-row items-center py-3 border-b border-gray-100">
                             <View className="bg-green-100 h-10 w-10 rounded-full items-center justify-center mr-3">
                                <Text className="font-bold text-green-700">{item.name[0]}</Text>
                            </View>
                            <View>
                                <Text className="font-bold text-dark">{item.name}</Text>
                                <Text className="text-gray-400 text-xs">{new Date(item.recorded_at).toLocaleTimeString()}</Text>
                            </View>
                            <View className="flex-1 items-end">
                                <Text className="text-green-600 font-bold capitalize">{item.status}</Text>
                            </View>
                        </View>
                    )}
                />
            </View>
        </View>
      </Modal>
    </View>
  );
}
