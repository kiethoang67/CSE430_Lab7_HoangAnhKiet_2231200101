import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const BASE_URL = 'https://kami-backend-5rs0.onrender.com';
const PRIMARY_COLOR = '#e91e63';

export default function CustomerScreen({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/customers`);
      setCustomers(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch customer list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCustomers();
    });
    return unsubscribe;
  }, [navigation]);

  const formatMoney = (amount) => {
    if (amount === undefined || amount === null) return '0 ₫';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const getLoyaltyText = (loyalty) => {
    if (!loyalty || loyalty === 'normal') return 'Guest';
    return loyalty.charAt(0).toUpperCase() + loyalty.slice(1);
  };

  const renderCustomerItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('CustomerDetail', { id: item._id })}
    >
      <View style={styles.cardInfo}>
        <Text style={styles.infoLine} numberOfLines={1}>
          <Text style={styles.label}>Customer: </Text>
          <Text style={styles.nameValue}>{item.name}</Text>
        </Text>

        <Text style={styles.infoLine} numberOfLines={1}>
          <Text style={styles.label}>Phone: </Text>
          <Text style={styles.value}>{item.phone}</Text>
        </Text>

        <Text style={styles.infoLine} numberOfLines={1}>
          <Text style={styles.label}>Total money: </Text>
          <Text style={styles.moneyValue}>{formatMoney(item.totalSpent)}</Text>
        </Text>
      </View>

      <View style={styles.badgeContainer}>
        <MaterialCommunityIcons name="crown" size={28} color={PRIMARY_COLOR} />
        <Text style={styles.badgeText}>{getLoyaltyText(item.loyalty)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading && customers.length === 0 ? (
        <ActivityIndicator
          size="large"
          color={PRIMARY_COLOR}
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={customers}
          keyExtractor={(item) => item._id}
          renderItem={renderCustomerItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddCustomer')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  infoLine: {
    fontSize: 15,
    marginBottom: 6,
  },
  label: {
    fontWeight: 'bold',
    color: '#333333',
  },
  nameValue: {
    fontWeight: 'bold',
    color: '#111111',
  },
  value: {
    color: '#444444',
  },
  moneyValue: {
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  badgeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
  },
  badgeText: {
    fontSize: 12,
    color: PRIMARY_COLOR,
    fontWeight: '600',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
});
