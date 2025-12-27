import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../products/providers/product_providers.dart';
import '../../../core/format/currency.dart';
import '../providers/order_providers.dart';
import '../data/order_repository.dart';
import '../model/order.dart';

class OrderListScreen extends ConsumerWidget {
  const OrderListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ordersAsync = ref.watch(ordersProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Đơn hàng của tôi')),
      body: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: ordersAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Lỗi: $e')),
              data: (orders) {
                if (orders.isEmpty)
                  return const Center(child: Text('Chưa có đơn hàng'));
                return ListView.separated(
                  itemCount: orders.length,
                  separatorBuilder: (_, __) => const Divider(height: 1),
                  itemBuilder: (context, index) {
                    final o = orders[index];
                    return ListTile(
                      title: Text('${o.orderNumber} · ${o.status}'),
                      subtitle: Text(o.items
                          .map((i) => '${i.product.name} x${i.quantity}')
                          .join(', ')),
                      trailing: SizedBox(
                        width: 140,
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text(
                              formatCurrency(o.total),
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                                color: Colors.deepOrange,
                              ),
                            ),
                            Text(o.paymentStatus),
                            if (o.status != 'cancelled') ...[
                              const SizedBox(height: 6),
                              TextButton(
                                style: TextButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 8, vertical: 6),
                                  minimumSize: const Size(64, 32),
                                  visualDensity: VisualDensity.compact,
                                  tapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                ),
                                onPressed: () =>
                                    _confirmCancel(context, ref, o),
                                child: const Text('Hủy',
                                    style: TextStyle(color: Colors.red)),
                              ),
                            ],
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _confirmCancel(
      BuildContext context, WidgetRef ref, OrderSummary order) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Hủy đơn hàng'),
        content: const Text('Bạn có chắc chắn hủy đơn hàng chứ?'),
        actions: [
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(false),
              child: const Text('Không')),
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(true),
              child: const Text('Hủy đơn')),
        ],
      ),
    );
    if (confirmed != true) return;

    final repo = ref.read(orderRepositoryProvider);
    try {
      await repo.cancelOrder(order.id);
      ref.invalidate(ordersProvider);
      ref.invalidate(productListProvider(const ProductQuery()));
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Đã hủy đơn hàng')));
        context.go('/products');
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Lỗi hủy đơn: $e')));
      }
    }
  }
}
