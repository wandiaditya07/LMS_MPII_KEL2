import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { StatusBar } from 'expo-status-bar';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data;

      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'teacher') {
        router.replace('/(app)/instructor/dashboard');
      } else {
        router.replace('/(app)/student/dashboard');
      }
    } catch (error) {
      Alert.alert('Login Failed', error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-secondary justify-center items-center px-6">
      <StatusBar style="dark" />
      
      <View className="items-center mb-10">
        <Image 
            source={require('../assets/logo_blue.png')} 
            style={{ width: 180, height: 180, resizeMode: 'contain' }} 
        />
        <Text className="text-3xl font-bold text-primary mt-4">CourseEdu LMS</Text>
      </View>

      <View className="bg-white p-8 rounded-2xl shadow-sm w-full max-w-sm border border-gray-200">
        <Text className="text-gray-700 mb-1 font-medium">Email</Text>
        <TextInput
          className="w-full bg-gray-50 p-4 rounded-xl mb-4 text-dark border border-gray-200"
          placeholder="Enter email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text className="text-gray-700 mb-1 font-medium">Password</Text>
        <TextInput
          className="w-full bg-gray-50 p-4 rounded-xl mb-8 text-dark border border-gray-200"
          placeholder="Enter password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity 
          className="w-full bg-primary p-4 rounded-xl items-center shadow-md"
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-lg">Sign In</Text>
          )}
        </TouchableOpacity>
      </View>
      
      <Text className="text-gray-400 mt-8 text-xs">Based on Kelompok 2 Requirements</Text>
    </View>
  );
}