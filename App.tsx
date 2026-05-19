import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StripeProvider } from '@stripe/stripe-react-native';

// Redux Store
import store from './src/store';

// Custom theme & icons
import Colors from './src/theme/colors';
import SVGIcon from './src/components/SVGIcon';

// Screens
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import ComboOfferDetailsScreen from './src/screens/ComboOfferDetailsScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import OrderTrackingScreen from './src/screens/OrderTrackingScreen';
import OrderHistoryScreen from './src/screens/OrderHistoryScreen';
import OrderDetailsScreen from './src/screens/OrderDetailsScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import AccountScreen from './src/screens/AccountScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();
const CartStack = createStackNavigator();
const OrdersStack = createStackNavigator();
const AccountStack = createStackNavigator();

// --- 1. Catalog Stack Flow ---
function HomeStackFlow() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <HomeStack.Screen name="ComboOfferDetails" component={ComboOfferDetailsScreen} />
    </HomeStack.Navigator>
  );
}

// --- 2. Shopping Bag Stack Flow ---
function CartStackFlow() {
  return (
    <CartStack.Navigator screenOptions={{ headerShown: false }}>
      <CartStack.Screen name="Cart" component={CartScreen} />
      <CartStack.Screen name="Checkout" component={CheckoutScreen} />
    </CartStack.Navigator>
  );
}

// --- 3. Order Tracking & History Stack Flow ---
function OrdersStackFlow() {
  return (
    <OrdersStack.Navigator screenOptions={{ headerShown: false }}>
      <OrdersStack.Screen name="OrderTracking" component={OrderTrackingScreen} />
      <OrdersStack.Screen name="OrderHistory" component={OrderHistoryScreen} />
      <OrdersStack.Screen name="OrderDetails" component={OrderDetailsScreen} />
    </OrdersStack.Navigator>
  );
}

// --- 3.5. Account Stack Flow ---
function AccountStackFlow() {
  return (
    <AccountStack.Navigator screenOptions={{ headerShown: false }}>
      <AccountStack.Screen name="AccountHome" component={AccountScreen} />
    </AccountStack.Navigator>
  );
}

// --- 4. Primary Authenticated Tab Hub ---
function MainTabHub() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: '#111322', // Glassmorphic deep card color
          borderTopWidth: 1,
          borderTopColor: Colors.cardBorder,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
        tabBarIcon: ({ color }) => {
          let iconName = 'bag';
          if (route.name === 'Catalog') iconName = 'home';
          else if (route.name === 'CartStack') iconName = 'cart';
          else if (route.name === 'Tracking') iconName = 'clock';
          else if (route.name === 'Account') iconName = 'user';
          return <SVGIcon name={iconName} size={20} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Catalog" component={HomeStackFlow} options={{ tabBarLabel: 'Catalog' }} />
      <Tab.Screen name="CartStack" component={CartStackFlow} options={{ tabBarLabel: 'My Bag' }} />
      <Tab.Screen name="Tracking" component={OrdersStackFlow} options={{ tabBarLabel: 'Tracking' }} />
      <Tab.Screen name="Account" component={AccountStackFlow} options={{ tabBarLabel: 'Account' }} />
    </Tab.Navigator>
  );
}

// --- Main App Wrapper ---
export default function App() {
  return (
    <Provider store={store}>
      <StripeProvider publishableKey="pk_test_mock_dev_key">
        <SafeAreaProvider>
          <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
              {/* Introductory flow */}
              <Stack.Screen name="Splash" component={SplashScreen} />
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
              
              {/* Main Application hub */}
              <Stack.Screen name="Main" component={MainTabHub} />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaProvider>
      </StripeProvider>
    </Provider>
  );
}
