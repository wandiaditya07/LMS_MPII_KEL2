import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../../services/api';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function SubmitAssignment() {
  const router = useRouter();
  const params = useLocalSearchParams(); // assignment params + my_submission if exists
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Parse if it came as string from navigation
  const assignmentTitle = params.title;
  const assignmentDesc = params.description;
  const assignmentId = params.id;
  const instructorFile = params.file_path; // File attached by instructor

  // Logic to handle existing submission status would ideally require fetching fresh status
  // But we can check if params passed specific submission data or we fetch it here.
  // For simplicity, let's assume we fetch my submission status on mount.
  const [mySubmission, setMySubmission] = useState(null);

  React.useEffect(() => {
    fetchMySubmission();
  }, []);

  const fetchMySubmission = async () => {
    const user = JSON.parse(await AsyncStorage.getItem('user'));
    try {
        const res = await api.get(`/assignments/student/${user.id}`);
        const sub = res.data.find(s => s.assignment_id == assignmentId);
        setMySubmission(sub);
    } catch (e) { console.log(e); }
  };

  const BASE_URL = Platform.OS === 'web' ? 'http://localhost:5000/' : 'http://10.0.2.2:5000/';

  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true
    });
    if (!result.canceled) {
      setFile(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      Alert.alert('Error', 'Please select a file to submit');
      return;
    }

    setLoading(true);
    const user = JSON.parse(await AsyncStorage.getItem('user'));
    
    const formData = new FormData();
    formData.append('assignment_id', assignmentId);
    formData.append('student_id', user.id);
    
    if (Platform.OS === 'web' && file.file) {
      formData.append('file', file.file);
    } else {
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/pdf',
      });
    }

    try {
      await api.post('/assignments/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Assignment submitted!');
      fetchMySubmission(); // Refresh status
      setFile(null);
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Failed to submit assignment');
    } finally {
      setLoading(false);
    }
  };

  const openInstructorFile = () => {
    if (instructorFile) {
        Linking.openURL(BASE_URL + instructorFile.replace(/\\/g, '/'));
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="bg-primary pt-12 pb-6 px-6 rounded-b-3xl mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-2xl font-bold">{assignmentTitle}</Text>
        <Text className="text-blue-100 mt-2">Due Date: {new Date(params.due_date).toLocaleDateString()}</Text>
      </View>

      <View className="px-6 mb-20">
        {/* Instruction Section */}
        <View className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
            <Text className="font-bold text-lg mb-2 text-dark">Instructions</Text>
            <Text className="text-gray-600 leading-6">{assignmentDesc || 'No description provided.'}</Text>
            
            {instructorFile && (
                <TouchableOpacity onPress={openInstructorFile} className="mt-4 flex-row items-center bg-white p-3 rounded-lg border border-blue-100">
                    <Ionicons name="document-attach" size={20} color="#1E40AF" />
                    <Text className="ml-2 text-primary font-bold">Download Attachment</Text>
                </TouchableOpacity>
            )}
        </View>

        {/* Grading Status Section */}
        {mySubmission && (
            <View className="mb-6">
                <Text className="font-bold text-lg mb-2 text-dark">Submission Status</Text>
                <View className="bg-white border border-gray-200 rounded-xl p-4">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-500">Status</Text>
                        <Text className="font-bold text-green-600">Submitted</Text>
                    </View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-gray-500">Date</Text>
                        <Text className="font-bold text-dark">{new Date(mySubmission.submitted_at).toLocaleString()}</Text>
                    </View>
                    {mySubmission.score ? (
                        <View className="mt-2 pt-2 border-t border-gray-100">
                             <View className="flex-row justify-between mb-2">
                                <Text className="text-gray-500">Score</Text>
                                <Text className="font-bold text-2xl text-primary">{mySubmission.score}/100</Text>
                            </View>
                            <View>
                                <Text className="text-gray-500 mb-1">Feedback</Text>
                                <Text className="text-dark bg-gray-50 p-2 rounded">{mySubmission.feedback || 'No feedback.'}</Text>
                            </View>
                        </View>
                    ) : (
                        <Text className="text-orange-500 font-bold mt-2">Waiting for grading...</Text>
                    )}
                </View>
            </View>
        )}

        {/* Upload Section (Only if not graded yet, usually) */}
        {(!mySubmission || !mySubmission.score) && (
            <View>
                <Text className="font-bold text-lg mb-2 text-dark">Your Work</Text>
                <TouchableOpacity onPress={pickDocument} className="flex-row items-center justify-center bg-gray-50 p-6 rounded-xl border-dashed border-2 border-gray-300 mb-4">
                    <Ionicons name={file ? "document" : "cloud-upload"} size={32} color="gray" />
                    <Text className="ml-2 text-gray-500 font-bold">{file ? file.name : 'Upload File'}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    className={`bg-primary p-4 rounded-xl items-center shadow-lg ${loading ? 'opacity-70' : ''}`}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Turn In</Text>}
                </TouchableOpacity>
            </View>
        )}
      </View>
    </ScrollView>
  );
}