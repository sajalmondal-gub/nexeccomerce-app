import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { ordersStart, setOrders, ordersFailure } from '../store/slices/orderSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

export const OrderHistoryScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector((state: RootState) => state.orders);

  const fetchOrders = async () => {
    dispatch(ordersStart());
    try {
      const response = await api.get('/orders');
      dispatch(setOrders(response.data.data));
    } catch (err: any) {
      dispatch(ordersFailure(err.response?.data?.message || 'Failed to fetch order history.'));
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [dispatch]);

  const renderStatusBadge = (status: string) => {
    let bg = 'rgba(255, 255, 255, 0.05)';
    let text = Colors.textSecondary;

    switch (status) {
      case 'delivered':
        bg = Colors.successGlow;
        text = Colors.success;
        break;
      case 'shipped':
        bg = 'rgba(56, 189, 248, 0.12)';
        text = '#38bdf8';
        break;
      case 'processing':
        bg = 'rgba(139, 92, 246, 0.12)';
        text = Colors.accent;
        break;
      case 'cancelled':
        bg = Colors.errorGlow;
        text = Colors.error;
        break;
      case 'pending':
      default:
        bg = 'rgba(245, 158, 11, 0.12)';
        text = Colors.warning;
        break;
    }

    return (
      <View style={[styles.badge, { backgroundColor: bg }]}>
        <Text style={[styles.badgeText, { color: text }]}>{status.toUpperCase()}</Text>
      </View>
    );
  };

  const renderPaymentBadge = (status: string) => {
    let bg = 'rgba(255, 255, 255, 0.05)';
    let text = Colors.textSecondary;

    if (status === 'paid') {
      bg = Colors.successGlow;
      text = Colors.success;
    } else if (status === 'refunded') {
      bg = 'rgba(168, 85, 247, 0.12)';
      text = Colors.accent;
    } else if (status === 'failed') {
      bg = Colors.errorGlow;
      text = Colors.error;
    } else {
      bg = 'rgba(245, 158, 11, 0.12)';
      text = Colors.warning;
    }

    return (
      <View style={[styles.badge, { backgroundColor: bg }]}>
        <Text style={[styles.badgeText, { color: text }]}>PAY: {status.toUpperCase()}</Text>
      </View>
    );
  };

  return (
    <PremiumGradient style={styles.container}>
      
      {/* Header */}
      <View style={styles.historyHeader}>
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchOrders}>
          <SVGIcon name="bolt" size={16} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      {isLoading && orders.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Fetching order registries...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={fetchOrders} tintColor={Colors.accent} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.orderCard}
              onPress={() => navigation.navigate('OrderDetails', { id: item.id })}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.orderNum}>#{item.order_number}</Text>
                  <Text style={styles.orderDate}>{item.created_at}</Text>
                </View>
                <SVGIcon name="chevron-right" size={18} color={Colors.textMuted} />
              </View>

              <View style={styles.cardBody}>
                <View style={styles.totalsCol}>
                  <Text style={styles.priceLabel}>Transaction Total</Text>
                  <Text style={styles.priceVal}>${item.total.toFixed(2)}</Text>
                </View>

                {/* Status Badges */}
                <View style={styles.badgesCol}>
                  {renderStatusBadge(item.order_status)}
                  {renderPaymentBadge(item.payment_status)}
                </View>
              </View>
            </TouchableOpacity>
          )}

          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <SVGIcon name="bag" size={42} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>No Orders Yet</Text>
              <Text style={styles.emptySubtitle}>You haven't placed any purchases inside the NexCommerce system yet.</Text>
            </View>
          }
        />
      )}

    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 14,
    color: Colors.textSecondary,
    fontSize: 13,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 30,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
  },
  refreshBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  orderCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: Colors.divider,
    paddingBottom: 12,
    marginBottom: 12,
  },
  orderNum: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  orderDate: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalsCol: {
    justifyContent: 'center',
  },
  priceLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceVal: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  badgesCol: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
});

export default OrderHistoryScreen;
