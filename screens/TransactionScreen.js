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

const BASE_URL = 'https://kami-backend-5rs0.onrender.com';
const PRIMARY_COLOR = '#e91e63';

export default function TransactionScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/transactions`);
      setTransactions(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch transactions list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTransactions();
    });
    return unsubscribe;
  }, [navigation]);

  const formatMoney = (amount) => {
    if (amount === undefined || amount === null) return '0 ₫';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const formatDateShort = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const getCustomerName = (customer) => {
    if (!customer) return '';
    if (typeof customer === 'object' && customer.name) {
      return customer.name;
    }
    return '';
  };

  const renderTransactionItem = ({ item }) => {
    const isCancelled = item.status === 'cancelled' || item.status === 'Cancelled';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('TransactionDetail', { id: item._id })}
      >
        {/* Card Header: Code - Date - Status */}
        <View style={styles.cardHeaderRow}>
          <Text style={styles.codeText} numberOfLines={1}>
            {item.id} - {formatDateShort(item.createdAt)}
            {isCancelled && <Text style={styles.cancelledText}> - Cancelled</Text>}
          </Text>
        </View>

        {/* Card Body: Services list (left) & Total Price (right) */}
        <View style={styles.cardBodyRow}>
          <View style={styles.servicesContainer}>
            {item.services &&
              item.services.map((svc, idx) => (
                <Text key={svc._id || idx} style={styles.serviceText} numberOfLines={1}>
                  - {svc.name}
                </Text>
              ))}
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>{formatMoney(item.price)}</Text>
          </View>
        </View>

        {/* Customer Footer */}
        <View style={styles.customerRow}>
          <Text style={styles.customerText} numberOfLines={1}>
            Customer: {getCustomerName(item.customer)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {loading && transactions.length === 0 ? (
        <ActivityIndicator
          size="large"
          color={PRIMARY_COLOR}
          style={styles.loader}
        />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item._id}
          renderItem={renderTransactionItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          // If there is an add transaction screen or prompt
          Alert.alert('Info', 'Add Transaction feature clicked');
        }}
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
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  codeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111111',
  },
  cancelledText: {
    color: PRIMARY_COLOR,
    fontWeight: 'bold',
  },
  cardBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  servicesContainer: {
    flex: 1,
    marginRight: 10,
  },
  serviceText: {
    fontSize: 13,
    color: '#444444',
    marginVertical: 1,
  },
  priceContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  customerRow: {
    marginTop: 6,
  },
  customerText: {
    fontSize: 13,
    color: '#777777',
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
