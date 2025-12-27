import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_providers.dart';
import '../../orders/providers/order_providers.dart';
import '../../orders/data/order_repository.dart';
import '../../products/providers/product_providers.dart';
import '../../../core/format/currency.dart';
import '../cart_provider.dart';

class CartScreen extends ConsumerWidget {
  const CartScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cart = ref.watch(cartProvider);
    final customer = ref.watch(currentCustomerProvider);
    final total = cart.fold<double>(
      0,
      (sum, item) => sum + item.product.price * item.quantity,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Giỏ hàng')),
      body: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: cart.isEmpty
                ? const Center(child: Text('Giỏ hàng trống'))
                : Column(
                    children: [
                      Expanded(
                        child: ListView.separated(
                          itemCount: cart.length,
                          separatorBuilder: (_, __) => const Divider(height: 1),
                          itemBuilder: (context, index) {
                            final item = cart[index];
                            return _CartRow(item: item);
                          },
                        ),
                      ),
                      const SizedBox(height: 8),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            'Tổng: ${formatCurrency(total)}',
                            style: Theme.of(context)
                                .textTheme
                                .titleMedium
                                ?.copyWith(
                                  fontWeight: FontWeight.w700,
                                  color: Colors.deepOrange,
                                ),
                          ),
                          const SizedBox(height: 8),
                          ElevatedButton(
                            onPressed: customer == null
                                ? null
                                : () => _checkout(context, ref, total,
                                    customer.address ?? ''),
                            child: const Text('Đặt hàng'),
                          ),
                        ],
                      )
                    ],
                  ),
          ),
        ),
      ),
    );
  }

  Future<void> _checkout(
      BuildContext context, WidgetRef ref, double total, String address) async {
    final cart = ref.read(cartProvider);
    if (cart.isEmpty) return;
    final customer = ref.read(currentCustomerProvider);
    if (customer == null) return;

    final paymentMethod = await _confirmOrderDialog(
      context,
      customerName: customer.fullName,
      customerEmail: customer.email,
      shippingAddr: address.isEmpty ? 'Chưa có địa chỉ' : address,
      total: total,
    );
    if (paymentMethod == null) return;

    final repo = ref.read(orderRepositoryProvider);
    try {
      await repo.createOrder(
        items: cart
            .map((c) => {
                  'product_id': c.product.id,
                  'quantity': c.quantity,
                })
            .toList(),
        shippingAddr: address.isEmpty ? 'Chưa có địa chỉ' : address,
        paymentMethod: paymentMethod,
      );
      ref.read(cartProvider.notifier).clear();
      ref.invalidate(ordersProvider);
      ref.invalidate(productListProvider(const ProductQuery()));
      if (!context.mounted) return;
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Đã tạo đơn hàng')));
    } catch (e) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text('Lỗi đặt hàng: $e')));
    }
  }
}

Future<String?> _confirmOrderDialog(
  BuildContext context, {
  required String customerName,
  required String customerEmail,
  required String shippingAddr,
  required double total,
}) async {
  String payment = 'cash';
  return showDialog<String>(
    context: context,
    builder: (ctx) {
      return StatefulBuilder(builder: (ctx, setState) {
        return AlertDialog(
          title: const Text('Xác nhận đặt hàng'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Khách: $customerName'),
              Text('Email: $customerEmail'),
              const SizedBox(height: 8),
              Text('Giao đến: $shippingAddr'),
              const SizedBox(height: 8),
              Text('Tổng: ${formatCurrency(total)}'),
              const Divider(height: 16),
              const Text('Phương thức thanh toán'),
              RadioListTile<String>(
                value: 'cash',
                groupValue: payment,
                title: const Text('Tiền mặt'),
                onChanged: (v) => setState(() => payment = v ?? 'cash'),
              ),
              RadioListTile<String>(
                value: 'transfer',
                groupValue: payment,
                title: const Text('Chuyển khoản'),
                onChanged: (v) => setState(() => payment = v ?? 'transfer'),
              ),
              RadioListTile<String>(
                value: 'card',
                groupValue: payment,
                title: const Text('Thẻ'),
                onChanged: (v) => setState(() => payment = v ?? 'card'),
              ),
            ],
          ),
          actions: [
            TextButton(
                onPressed: () => Navigator.of(ctx).pop(),
                child: const Text('Hủy')),
            ElevatedButton(
                onPressed: () => Navigator.of(ctx).pop(payment),
                child: const Text('Đặt hàng')),
          ],
        );
      });
    },
  );
}

class _CartRow extends ConsumerWidget {
  const _CartRow({required this.item});
  final CartItem item;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ListTile(
      title: Text(item.product.name),
      subtitle: Text(formatCurrency(item.product.price)),
      leading: CircleAvatar(child: Text(item.quantity.toString())),
      trailing: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            icon: const Icon(Icons.remove_circle_outline),
            onPressed: () => ref
                .read(cartProvider.notifier)
                .updateQuantity(item.product.id, item.quantity - 1),
          ),
          IconButton(
            icon: const Icon(Icons.add_circle_outline),
            onPressed: () => ref
                .read(cartProvider.notifier)
                .updateQuantity(item.product.id, item.quantity + 1),
          ),
          IconButton(
            icon: const Icon(Icons.delete_outline, color: Colors.red),
            onPressed: () =>
                ref.read(cartProvider.notifier).remove(item.product.id),
          ),
        ],
      ),
    );
  }
}
