import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BASE_URL = 'https://kami-backend-5rs0.onrender.com';
const PRIMARY_COLOR = '#e91e63';

export default function AddTransactionScreen({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [executors, setExecutors] = useState([]);

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [selectedServices, setSelectedServices] = useState({}); // { [serviceId]: { quantity: number, executorId: string } }

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modals
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [activeExecutorServiceId, setActiveExecutorServiceId] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [custRes, svcRes, userRes] = await Promise.all([
        axios.get(`${BASE_URL}/customers`),
        axios.get(`${BASE_URL}/services`),
        axios.get(`${BASE_URL}/users`),
      ]);

      setCustomers(custRes.data);
      setServices(svcRes.data);
      setExecutors(userRes.data);

      if (custRes.data && custRes.data.length > 0) {
        setSelectedCustomerId(custRes.data[0]._id);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not load form data');
    } finally {
      setLoading(false);
    }
  };

  const selectedCustomerObj = useMemo(() => {
    return customers.find((c) => c._id === selectedCustomerId);
  }, [customers, selectedCustomerId]);

  const toggleServiceSelection = (serviceId) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[serviceId]) {
        delete next[serviceId];
      } else {
        const defaultExecutor = executors.length > 0 ? executors[0]._id : '';
        next[serviceId] = { quantity: 1, executorId: defaultExecutor };
      }
      return next;
    });
  };

  const updateQuantity = (serviceId, delta) => {
    setSelectedServices((prev) => {
      if (!prev[serviceId]) return prev;
      const currentQty = prev[serviceId].quantity;
      const newQty = Math.max(1, currentQty + delta);
      return {
        ...prev,
        [serviceId]: {
          ...prev[serviceId],
          quantity: newQty,
        },
      };
    });
  };

  const setServiceExecutor = (serviceId, executorId) => {
    setSelectedServices((prev) => {
      if (!prev[serviceId]) return prev;
      return {
        ...prev,
        [serviceId]: {
          ...prev[serviceId],
          executorId,
        },
      };
    });
  };

  const totalPrice = useMemo(() => {
    let total = 0;
    Object.keys(selectedServices).forEach((svcId) => {
      const svc = services.find((s) => s._id === svcId);
      if (svc) {
        const qty = selectedServices[svcId].quantity;
        total += (svc.price || 0) * qty;
      }
    });
    return total;
  }, [selectedServices, services]);

  const formatMoney = (amount) => {
    if (amount === undefined || amount === null) return '0 ₫';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };

  const handleAddTransaction = async () => {
    if (!selectedCustomerId) {
      Alert.alert('Validation Error', 'Please select a customer');
      return;
    }

    const selectedKeys = Object.keys(selectedServices);
    if (selectedKeys.length === 0) {
      Alert.alert('Validation Error', 'Please select at least one service');
      return;
    }

    const payloadServices = selectedKeys.map((svcId) => {
      const item = selectedServices[svcId];
      return {
        _id: svcId,
        quantity: item.quantity,
        userId: item.executorId || (executors[0] ? executors[0]._id : undefined),
      };
    });

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(
        `${BASE_URL}/transactions`,
        {
          customer: selectedCustomerId,
          services: payloadServices,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      Alert.alert('Success', 'Transaction created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Failed to add transaction';
      Alert.alert('Error', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Customer Select Field */}
        <Text style={styles.label}>Customer *</Text>
        <TouchableOpacity
          style={styles.dropdownPicker}
          activeOpacity={0.7}
          onPress={() => setShowCustomerModal(true)}
        >
          <Text
            style={
              selectedCustomerObj ? styles.dropdownText : styles.dropdownPlaceholder
            }
          >
            {selectedCustomerObj
              ? `${selectedCustomerObj.name}`
              : 'Select customer'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#777777" />
        </TouchableOpacity>

        {/* Services List */}
        {services.map((svc) => {
          const isSelected = !!selectedServices[svc._id];
          const svcData = selectedServices[svc._id];
          const executorObj = executors.find(
            (e) => e._id === svcData?.executorId,
          );

          return (
            <View key={svc._id} style={styles.serviceItemContainer}>
              {/* Service Selection Row */}
              <TouchableOpacity
                style={styles.serviceHeaderRow}
                activeOpacity={0.7}
                onPress={() => toggleServiceSelection(svc._id)}
              >
                <View
                  style={[
                    styles.checkboxCircle,
                    isSelected && styles.checkboxSelected,
                  ]}
                >
                  {isSelected && (
                    <Ionicons name="checkmark" size={14} color="#ffffff" />
                  )}
                </View>
                <Text style={styles.serviceNameText}>{svc.name}</Text>
              </TouchableOpacity>

              {/* Expand Controls if Selected */}
              {isSelected && (
                <View style={styles.serviceExpandedBox}>
                  <View style={styles.controlsRow}>
                    {/* Quantity Selector */}
                    <View style={styles.quantityContainer}>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(svc._id, -1)}
                      >
                        <Text style={styles.qtyBtnText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{svcData.quantity}</Text>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(svc._id, 1)}
                      >
                        <Text style={styles.qtyBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Executor Picker Button */}
                    <TouchableOpacity
                      style={styles.executorPickerBtn}
                      onPress={() => setActiveExecutorServiceId(svc._id)}
                    >
                      <Text style={styles.executorBtnText} numberOfLines={1}>
                        {executorObj ? executorObj.name : 'Executor'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color="#777777" />
                    </TouchableOpacity>
                  </View>

                  {/* Price Text */}
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>
                      Price:{' '}
                      <Text style={styles.priceValue}>
                        {formatMoney((svc.price || 0) * svcData.quantity)}
                      </Text>
                    </Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Bottom Floating Submit Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.85}
          onPress={handleAddTransaction}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.submitBtnText}>
              See summary: ({formatMoney(totalPrice)})
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Customer Selection Modal */}
      <Modal
        visible={showCustomerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCustomerModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCustomerModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Customer</Text>
            <FlatList
              data={customers}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOptionItem}
                  onPress={() => {
                    setSelectedCustomerId(item._id);
                    setShowCustomerModal(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item.name}</Text>
                  <Text style={styles.modalOptionSub}>{item.phone}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Executor Selection Modal */}
      <Modal
        visible={!!activeExecutorServiceId}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveExecutorServiceId(null)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setActiveExecutorServiceId(null)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Executor</Text>
            <FlatList
              data={executors}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOptionItem}
                  onPress={() => {
                    if (activeExecutorServiceId) {
                      setServiceExecutor(activeExecutorServiceId, item._id);
                    }
                    setActiveExecutorServiceId(null);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item.name}</Text>
                  <Text style={styles.modalOptionSub}>{item.phone}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 8,
  },
  dropdownPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    marginBottom: 20,
  },
  dropdownText: {
    fontSize: 15,
    color: '#222222',
    fontWeight: '500',
  },
  dropdownPlaceholder: {
    fontSize: 15,
    color: '#888888',
  },
  serviceItemContainer: {
    marginBottom: 12,
  },
  serviceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  checkboxCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#ffa726',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxSelected: {
    backgroundColor: '#ffa726',
    borderColor: '#ffa726',
  },
  serviceNameText: {
    fontSize: 15,
    color: '#333333',
    fontWeight: '500',
    flex: 1,
  },
  serviceExpandedBox: {
    marginLeft: 34,
    marginTop: 6,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 6,
    marginRight: 16,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f7',
  },
  qtyBtnText: {
    fontSize: 16,
    color: '#333333',
    fontWeight: 'bold',
  },
  qtyText: {
    width: 36,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111111',
  },
  executorPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 120,
  },
  executorBtnText: {
    fontSize: 13,
    color: '#555555',
    marginRight: 6,
  },
  priceRow: {
    marginTop: 2,
  },
  priceLabel: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  priceValue: {
    color: PRIMARY_COLOR,
    fontWeight: 'bold',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  submitBtn: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalOptionItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
  },
  modalOptionSub: {
    fontSize: 13,
    color: '#777777',
    marginTop: 2,
  },
});
