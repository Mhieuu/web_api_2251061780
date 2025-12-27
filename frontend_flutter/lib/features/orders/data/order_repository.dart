import 'package:dio/dio.dart';
import '../model/order.dart';

class OrderRepository {
  OrderRepository(this._dio);
  final Dio _dio;

  Future<void> createOrder({
    required List<Map<String, dynamic>> items,
    required String shippingAddr,
    String? paymentMethod,
  }) async {
    await _dio.post('/orders', data: {
      'items': items,
      'shipping_addr': shippingAddr,
      if (paymentMethod != null) 'payment_method': paymentMethod,
    });
  }

  Future<List<OrderSummary>> listOrders({
    required int customerId,
    bool isAdmin = false,
  }) async {
    final path =
        isAdmin ? '/orders/admin/all' : '/orders/customers/$customerId';
    final res = await _dio.get(path);
    final data = res.data as Map<String, dynamic>;
    final orders = data['data']['orders'] as List<dynamic>;
    return orders
        .map((o) => OrderSummary.fromJson(o as Map<String, dynamic>))
        .toList();
  }

  Future<void> cancelOrder(int orderId) async {
    await _dio.put('/orders/$orderId/status', data: {'status': 'cancelled'});
  }
}
