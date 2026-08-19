import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MenuProvider } from 'react-native-popup-menu';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Import Screens
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import CustomerScreen from './screens/CustomerScreen';
import AddCustomerScreen from './screens/AddCustomerScreen';
import CustomerDetailScreen from './screens/CustomerDetailScreen';
import TransactionScreen from './screens/TransactionScreen';
import TransactionDetailScreen from './screens/TransactionDetailScreen';
import AddTransactionScreen from './screens/AddTransactionScreen';
import SettingScreen from './screens/SettingScreen';

import AddServiceScreen from './components/AddServiceScreen';
import ServiceDetailScreen from './components/ServiceDetailScreen';
import EditServiceScreen from './components/EditServiceScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const PRIMARY_COLOR = '#e91e63';

function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Customer"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Transaction') {
            iconName = focused ? 'cash' : 'cash-outline';
          } else if (route.name === 'Customer') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Setting') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size || 24} color={color} />;
        },
        tabBarActiveTintColor: PRIMARY_COLOR,
        tabBarInactiveTintColor: '#777777',
        headerStyle: { backgroundColor: PRIMARY_COLOR },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: 'bold' },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'hoanganhkiet 2231200101' }}
      />
      <Tab.Screen
        name="Transaction"
        component={TransactionScreen}
        options={{ title: 'Transaction' }}
      />
      <Tab.Screen
        name="Customer"
        component={CustomerScreen}
        options={{ title: 'Customer' }}
      />
      <Tab.Screen
        name="Setting"
        component={SettingScreen}
        options={{ title: 'Setting' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <MenuProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: PRIMARY_COLOR },
            headerTintColor: '#ffffff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        >
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Main"
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddCustomer"
            component={AddCustomerScreen}
            options={{ title: 'Add customer' }}
          />
          <Stack.Screen
            name="CustomerDetail"
            component={CustomerDetailScreen}
            options={{ title: 'Customer detail' }}
          />
          <Stack.Screen
            name="AddTransaction"
            component={AddTransactionScreen}
            options={{ title: 'Add transaction' }}
          />
          <Stack.Screen
            name="AddService"
            component={AddServiceScreen}
            options={{ title: 'Service' }}
          />
          <Stack.Screen
            name="ServiceDetail"
            component={ServiceDetailScreen}
            options={{ title: 'Service detail' }}
          />
          <Stack.Screen
            name="EditService"
            component={EditServiceScreen}
            options={{ title: 'Service' }}
          />
          <Stack.Screen
            name="TransactionDetail"
            component={TransactionDetailScreen}
            options={{ title: 'Transaction detail' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </MenuProvider>
  );
}
