import React, { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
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

export default function CustomerDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomerDetail = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/customers/${id}`);
      setCustomer(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch customer details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCustomerDetail();
    });
    return unsubscribe;
  }, [navigation, fetchCustomerDetail]);

  const handleEdit = useCallback(() => {
    if (customer) {
      navigation.navigate('AddCustomer', { customer });
    }
  }, [navigation, customer]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Alert',
      'Are you sure you want to remove this client? This will not be possible to return',
      [
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              await axios.delete(`${BASE_URL}/customers/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              Alert.alert('Success', 'Customer deleted successfully', [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (error) {
              const errorMsg =
                error.response?.data?.error || 'Failed to delete customer';
              Alert.alert('Error', errorMsg);
            }
          },
        },
        { text: 'CANCEL', style: 'cancel' },
      ],
    );
  }, [id, navigation]);

  const renderHeaderRight = useCallback(
    () => (
      <Menu>
        <MenuTrigger>
          <Ionicons
            name="ellipsis-vertical"
            size={24}
            color="#ffffff"
            style={styles.headerMenuIcon}
          />
        </MenuTrigger>
        <MenuOptions customStyles={menuOptionsStyles}>
          <MenuOption onSelect={handleEdit}>
            <View style={styles.menuOptionRow}>
              <Ionicons name="create-outline" size={18} color="#e91e63" />
              <Text style={styles.menuOptionText}>Edit</Text>
            </View>
          </MenuOption>
          <MenuOption onSelect={handleDelete}>
            <View style={styles.menuOptionRow}>
              <Ionicons name="trash-outline" size={18} color="#e91e63" />
              <Text style={styles.menuOptionText}>Delete</Text>
            </View>
          </MenuOption>
        </MenuOptions>
      </Menu>
    ),
    [handleEdit, handleDelete],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: renderHeaderRight,
    });
  }, [navigation, renderHeaderRight]);

  const formatMoney = (amount) => {
    if (amount === undefined || amount === null) return '0 ₫';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (loading && !customer) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.noDataText}>No customer data found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* General Information Section */}
      <Text style={styles.sectionHeader}>General information</Text>
      <View style={styles.card}>
        <View style={styles.infoLine}>
          <Text style={styles.label}>Name: </Text>
          <Text style={styles.valueBold}>{customer.name}</Text>
        </View>

        <View style={styles.infoLine}>
          <Text style={styles.label}>Phone: </Text>
          <Text style={styles.valueBold}>{customer.phone}</Text>
        </View>

        <View style={styles.infoLine}>
          <Text style={styles.label}>Total spent: </Text>
          <Text style={styles.moneyValue}>{formatMoney(customer.totalSpent)}</Text>
        </View>

        <View style={styles.infoLine}>
          <Text style={styles.label}>Time: </Text>
          <Text style={styles.valueBold}>{formatDate(customer.createdAt)}</Text>
        </View>

        <View style={styles.infoLine}>
          <Text style={styles.label}>Last update: </Text>
          <Text style={styles.valueBold}>{formatDate(customer.updatedAt)}</Text>
        </View>
      </View>

      {/* Transaction History Section */}
      <Text style={styles.sectionHeader}>Transaction history</Text>
      {customer.transactions && customer.transactions.length > 0 ? (
        customer.transactions.map((tx, idx) => (
          <TouchableOpacity
            key={tx._id || idx}
            style={styles.txCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('TransactionDetail', { id: tx._id })}
          >
            <Text style={styles.txHeader}>
              {tx.id} - {formatDate(tx.createdAt)}
            </Text>

            <View style={styles.txBody}>
              <View style={styles.txServices}>
                {tx.services &&
                  tx.services.map((svc, sIdx) => (
                    <Text key={svc._id || sIdx} style={styles.txServiceText} numberOfLines={1}>
                      - {svc.name}
                    </Text>
                  ))}
              </View>
              <Text style={styles.txPrice}>{formatMoney(tx.price)}</Text>
            </View>
          </TouchableOpacity>
        ))
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No transaction history.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const menuOptionsStyles = {
  optionsContainer: {
    padding: 6,
    borderRadius: 8,
    width: 130,
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f7',
  },
  noDataText: {
    fontSize: 16,
    color: '#666666',
  },
  headerMenuIcon: {
    marginRight: 15,
  },
  menuOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  menuOptionText: {
    fontSize: 15,
    color: PRIMARY_COLOR,
    fontWeight: '600',
    marginLeft: 10,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
    marginTop: 12,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  infoLine: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  label: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  valueBold: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111111',
    flexShrink: 1,
  },
  moneyValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  txCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  txHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#111111',
    marginBottom: 6,
  },
  txBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  txServices: {
    flex: 1,
    marginRight: 10,
  },
  txServiceText: {
    fontSize: 13,
    color: '#555555',
    marginVertical: 1,
  },
  txPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderColor: '#e8e8e8',
    borderWidth: 1,
  },
  emptyText: {
    color: '#888888',
    fontSize: 14,
  },
});
