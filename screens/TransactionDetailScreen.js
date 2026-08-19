import React, { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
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

export default function TransactionDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTransactionDetail = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/transactions/${id}`);
      setTransaction(response.data);
    } catch (error) {
      Alert.alert('Error', 'Could not fetch transaction detail');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTransactionDetail();
    });
    return unsubscribe;
  }, [navigation, fetchTransactionDetail]);

  const handleCancelTransaction = useCallback(() => {
    Alert.alert(
      'Warning',
      'Are you sure you want to cancel this transaction? This will affect the customer transaction information',
      [
        {
          text: 'YES',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              await axios.delete(`${BASE_URL}/transactions/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              Alert.alert('Success', 'Transaction cancelled successfully');
              fetchTransactionDetail();
            } catch (error) {
              const errorMsg =
                error.response?.data?.error || 'Failed to cancel transaction';
              Alert.alert('Error', errorMsg);
            }
          },
        },
        { text: 'CANCEL', style: 'cancel' },
      ],
    );
  }, [id, fetchTransactionDetail]);

  const handleSeeMoreDetails = useCallback(() => {
    if (transaction) {
      Alert.alert('Transaction Details', JSON.stringify(transaction, null, 2));
    }
  }, [transaction]);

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
          <MenuOption onSelect={handleSeeMoreDetails} text="See more details" />
          <MenuOption onSelect={handleCancelTransaction}>
            <Text style={styles.cancelOptionText}>Cancel transaction</Text>
          </MenuOption>
        </MenuOptions>
      </Menu>
    ),
    [handleSeeMoreDetails, handleCancelTransaction],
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

  const formatDateFull = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  const getCustomerDetailText = (customer) => {
    if (!customer) return '';
    if (typeof customer === 'object') {
      const name = customer.name || '';
      const phone = customer.phone ? ` - ${customer.phone}` : '';
      return `${name}${phone}`;
    }
    return String(customer);
  };

  const formatDiscount = (before, finalPrice) => {
    if (before === undefined || finalPrice === undefined) return '0 ₫';
    const diff = before - finalPrice;
    if (diff > 0) {
      return `-${diff.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ₫`;
    }
    return '0 ₫';
  };

  if (loading && !transaction) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.loaderContainer}>
        <Text style={styles.noDataText}>No transaction data found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* General information section */}
      <Text style={styles.sectionHeader}>General information</Text>
      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Transaction code</Text>
          <Text style={styles.infoValueBold}>{transaction.id}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Customer</Text>
          <Text style={styles.infoValueBold}>
            {getCustomerDetailText(transaction.customer)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Creation time</Text>
          <Text style={styles.infoValueBold}>
            {formatDateFull(transaction.createdAt)}
          </Text>
        </View>
      </View>

      {/* Services list section */}
      <Text style={styles.sectionHeader}>Services list</Text>
      <View style={styles.card}>
        {transaction.services &&
          transaction.services.map((item, index) => {
            const lineTotal = (item.price || 0) * (item.quantity || 1);
            return (
              <View key={item._id || index} style={styles.serviceRow}>
                <Text style={styles.serviceName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.serviceQuantity}>x{item.quantity || 1}</Text>
                <Text style={styles.servicePrice}>{formatMoney(lineTotal)}</Text>
              </View>
            );
          })}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Total</Text>
          <Text style={styles.infoValueBold}>
            {formatMoney(transaction.priceBeforePromotion)}
          </Text>
        </View>
      </View>

      {/* Cost section */}
      <Text style={styles.sectionHeader}>Cost</Text>
      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Amount of money</Text>
          <Text style={styles.infoValueBold}>
            {formatMoney(transaction.priceBeforePromotion)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Discount</Text>
          <Text style={styles.infoValueBold}>
            {formatDiscount(transaction.priceBeforePromotion, transaction.price)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.totalPaymentLabel}>Total payment</Text>
          <Text style={styles.totalPaymentValue}>
            {formatMoney(transaction.price)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const menuOptionsStyles = {
  optionsContainer: {
    padding: 5,
    borderRadius: 8,
    width: 170,
  },
  optionText: {
    fontSize: 15,
    padding: 6,
    color: '#222222',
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
  cancelOptionText: {
    fontSize: 15,
    padding: 6,
    color: PRIMARY_COLOR,
    fontWeight: '600',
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  infoValueBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111111',
    textAlign: 'right',
    flexShrink: 1,
    marginLeft: 16,
  },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  serviceName: {
    flex: 1,
    fontSize: 14,
    color: '#222222',
    marginRight: 8,
  },
  serviceQuantity: {
    fontSize: 13,
    color: '#888888',
    marginRight: 16,
    textAlign: 'center',
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111111',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#eeeeee',
    marginVertical: 10,
  },
  totalPaymentLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111111',
  },
  totalPaymentValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
});
