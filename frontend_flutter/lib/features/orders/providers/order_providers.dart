import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_providers.dart';
import '../data/order_repository.dart';
import '../model/order.dart';

final orderRepositoryProvider = Provider<OrderRepository>((ref) {
  return OrderRepository(ref.read(dioProvider));
});

final ordersProvider =
    FutureProvider.autoDispose<List<OrderSummary>>((ref) async {
  final customer = ref.watch(currentCustomerProvider);
  if (customer == null) throw Exception('Bạn chưa đăng nhập');

  final repo = ref.read(orderRepositoryProvider);
  final isAdmin = customer.role == 'ADMIN';
  return repo.listOrders(customerId: customer.id, isAdmin: isAdmin);
});
