import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function SubmissionDetail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [score, setScore] = useState(params.score ? String(params.score) : '');
  const [feedback, setFeedback] = useState(params.feedback || '');
  const [loading, setLoading] = useState(false);

  // BASE URL for file view
  const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000/' : 'http://10.0.2.2:5000/';

  const handleGrade = async () => {
    if (!score) {
      Alert.alert('Error', 'Please enter a score');
      return;
    }

    setLoading(true);
    try {
      await api.post('/assignments/grade', {
        submission_id: params.id,
        grade: score,
        feedback
      });
      Alert.alert('Success', 'Submission graded!');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to grade');
    } finally {
      setLoading(false);
    }
  };

  const openFile = () => {
    if (params.file_path) {
        // file_path is something like "uploads/123-file.pdf"
        // We need to construct full URL
        const fullUrl = BASE_URL + params.file_path.replace(/\\/g, '/');
        Linking.openURL(fullUrl);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-6">
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color="#1E40AF" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-dark">Grade Submission</Text>
      </View>

      <View className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100">
        <Text className="text-gray-500 text-xs uppercase mb-1">Student</Text>
        <Text className="text-lg font-bold text-dark mb-4">{params.student_name}</Text>
        
        <Text className="text-gray-500 text-xs uppercase mb-1">Submitted File</Text>
        <TouchableOpacity onPress={openFile} className="flex-row items-center bg-white p-3 rounded-lg border border-gray-200">
            <Ionicons name="document-text" size={20} color="#1E40AF" />
            <Text className="ml-2 text-primary font-medium underline">View Answer File</Text>
        </TouchableOpacity>
      </View>

      <Text className="label mb-2 font-bold text-dark">Score (0-100)</Text>
      <TextInput 
        className="input bg-white border border-gray-200 p-4 rounded-xl mb-4 text-xl font-bold text-center"
        value={score} 
        onChangeText={setScore} 
        keyboardType="numeric"
        placeholder="00"
      />

      <Text className="label mb-2 font-bold text-dark">Feedback</Text>
      <TextInput 
        className="input bg-white border border-gray-200 p-4 rounded-xl mb-6 h-32"
        value={feedback} 
        onChangeText={setFeedback} 
        placeholder="Good job, but..." 
        multiline 
        textAlignVertical="top"
      />

      <TouchableOpacity 
        className={`bg-primary p-4 rounded-xl items-center shadow-lg ${loading ? 'opacity-70' : ''}`}
        onPress={handleGrade}
        disabled={loading}
      >
        <Text className="text-white font-bold text-lg">Submit Grade</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
