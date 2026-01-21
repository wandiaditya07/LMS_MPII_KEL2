import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

// Custom Web Date Picker
const WebDatePicker = ({ value, onChange }) => {
  if (Platform.OS !== 'web') return null;
  return (
    <input
      type="date"
      value={value.toISOString().split('T')[0]}
      onChange={(e) => onChange(null, new Date(e.target.value))}
      style={{
        padding: 10,
        borderRadius: 10,
        border: '1px solid #E5E7EB',
        backgroundColor: '#F9FAFB',
        width: '100%',
        fontSize: 14,
        color: '#333'
      }}
    />
  );
};

export default function CreateAssignment() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowPicker(false); // Close modal on Android/iOS
    setDate(currentDate);
  };

  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (!result.canceled) setFile(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    const user = JSON.parse(await AsyncStorage.getItem('user'));
    
    // Format date to YYYY-MM-DD for backend
    const formattedDate = date.toISOString().split('T')[0];

    const formData = new FormData();
    formData.append('teacher_id', user.id);
    formData.append('course_id', 1); // Default Course
    formData.append('title', title);
    formData.append('description', description);
    formData.append('due_date', formattedDate);
    formData.append('type', 'assignment');
    
    if (Platform.OS === 'web' && file.file) {
      formData.append('file', file.file);
    } else if (file) {
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/pdf',
      });
    }

    try {
      await api.post('/assignments/create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Assignment posted successfully!', [
        { text: 'OK', onPress: () => router.replace('/(app)/instructor/assignments') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-6">
      <View className="flex-row items-center mb-8">
        <TouchableOpacity onPress={() => router.back()} className="bg-gray-100 p-2 rounded-full mr-4">
            <Ionicons name="arrow-back" size={24} color="#1E40AF" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-dark">New Assignment</Text>
      </View>

      <Text className="text-gray-500 font-bold mb-2 uppercase text-[10px]">Basic Info</Text>
      <TextInput 
        className="bg-gray-50 p-4 rounded-xl mb-4 border border-gray-100" 
        placeholder="Assignment Title" 
        value={title} 
        onChangeText={setTitle} 
      />

      <Text className="text-gray-500 font-bold mb-2 uppercase text-[10px]">Instructions</Text>
      <TextInput 
        className="bg-gray-50 p-4 rounded-xl mb-6 h-32 border border-gray-100" 
        placeholder="Write instructions here..." 
        multiline 
        textAlignVertical="top"
        value={description}
        onChangeText={setDescription}
      />

      <View className="flex-row mb-6">
          <View className="flex-1 mr-2">
            <Text className="text-gray-500 font-bold mb-2 uppercase text-[10px]">Due Date</Text>
            
            {/* Conditional Rendering: Web vs Native */}
            {Platform.OS === 'web' ? (
                <WebDatePicker value={date} onChange={onChangeDate} />
            ) : (
                <>
                    <TouchableOpacity 
                        onPress={() => setShowPicker(true)}
                        className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex-row justify-between items-center"
                    >
                        <Text className="text-dark">{date.toLocaleDateString()}</Text>
                        <Ionicons name="calendar-outline" size={18} color="gray" />
                    </TouchableOpacity>
                    
                    {showPicker && (
                        <DateTimePicker
                            value={date}
                            mode="date"
                            display="default"
                            onChange={onChangeDate}
                            maximumDate={new Date(2030, 11, 31)}
                            minimumDate={new Date()}
                        />
                    )}
                </>
            )}
          </View>
          <View className="flex-1 ml-2">
            <Text className="text-gray-500 font-bold mb-2 uppercase text-[10px]">File</Text>
            <TouchableOpacity onPress={pickDocument} className="bg-blue-50 p-3 rounded-xl border border-blue-200 items-center">
                <Text className="text-primary font-bold" numberOfLines={1}>{file ? file.name : 'Upload'}</Text>
            </TouchableOpacity>
          </View>
      </View>

      <TouchableOpacity 
        className={`bg-primary p-5 rounded-2xl items-center shadow-lg mb-10 ${loading ? 'opacity-70' : ''}`}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Post Assignment</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}
