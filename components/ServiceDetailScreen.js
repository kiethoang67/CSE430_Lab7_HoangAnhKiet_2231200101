import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BASE_URL = 'https://kami-backend-5rs0.onrender.com';
const PRIMARY_COLOR = '#e91e63';

export default function ServiceDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [service, setService] = useState(null);

  const fetchServiceDetail = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/services/${id}`);
      setService(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch service details');
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchServiceDetail();
    });
    return unsubscribe;
  }, [navigation]);

  const handleDelete = async () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to remove this service? This operation cannot be returned',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              await axios.delete(`${BASE_URL}/services/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ],
    );
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Menu>
          <MenuTrigger>
            <Ionicons
              name="ellipsis-vertical"
              size={24}
              color="#fff"
              style={{ marginRight: 15 }}
            />
          </MenuTrigger>
          <MenuOptions>
            <MenuOption
              onSelect={() => navigation.navigate('EditService', { service })}
              text="Edit"
            />
            <MenuOption onSelect={handleDelete} text="Delete" />
          </MenuOptions>
        </Menu>
      ),
    });
  }, [navigation, service]);

  if (!service)
    return (
      <ActivityIndicator
        size="large"
        color={PRIMARY_COLOR}
        style={{ flex: 1 }}
      />
    );

  return (
    <View style={styles.detailContainer}>
      <Text style={styles.detailText}>
        <Text style={styles.bold}>Service name:</Text> {service.name}
      </Text>
      <Text style={styles.detailText}>
        <Text style={styles.bold}>Price:</Text> {service.price} ₫
      </Text>
      <Text style={styles.detailText}>
        <Text style={styles.bold}>Creator:</Text>{' '}
        {service.createdBy?.name || 'hoanganhkiet 2231200101'}
      </Text>
      <Text style={styles.detailText}>
        <Text style={styles.bold}>Time:</Text>{' '}
        {new Date(service.createdAt).toLocaleString()}
      </Text>
      <Text style={styles.detailText}>
        <Text style={styles.bold}>Final update:</Text>{' '}
        {new Date(service.updatedAt).toLocaleString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  detailContainer: { flex: 1, padding: 16, backgroundColor: '#fce4ec' },
  detailText: { fontSize: 16, marginBottom: 10, lineHeight: 24 },
  bold: { fontWeight: 'bold' },
});
