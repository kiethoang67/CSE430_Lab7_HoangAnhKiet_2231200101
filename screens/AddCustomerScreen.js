import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const BASE_URL = 'https://kami-backend-5rs0.onrender.com';
const PRIMARY_COLOR = '#e91e63';

export default function AddCustomerScreen({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddCustomer = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter customer name');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Validation Error', 'Please enter phone number');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.post(
        `${BASE_URL}/customers`,
        { name: name.trim(), phone: phone.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data) {
        Alert.alert('Success', 'Customer added successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.error ||
        'Failed to add customer';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Customer Name Field */}
      <Text style={styles.label}>Customer name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Input your customer's name"
        placeholderTextColor="#999999"
        value={name}
        onChangeText={setName}
      />

      {/* Phone Field */}
      <Text style={styles.label}>Phone *</Text>
      <TextInput
        style={styles.input}
        placeholder="Input phone number"
        placeholderTextColor="#999999"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      {/* Submit Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleAddCustomer}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Add</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f3f3f5',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#333333',
    marginBottom: 20,
  },
  button: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
