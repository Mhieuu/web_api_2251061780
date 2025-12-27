import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/format/currency.dart';
import '../../auth/providers/auth_providers.dart';
import '../../cart/cart_provider.dart';
import '../../orders/providers/order_providers.dart';
import '../providers/product_providers.dart';
import '../model/product.dart';
import 'product_form_dialog.dart';

class ProductDetailScreen extends ConsumerWidget {
  const ProductDetailScreen({super.key, required this.productId});
  final int productId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final productAsync = ref.watch(productDetailProvider(productId));
    final customer = ref.watch(currentCustomerProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Chi tiết sản phẩm')),
      body: productAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Lỗi: $e')),
        data: (product) {
          final canOrder =
              customer != null && product.stock > 0 && product.isAvailable;
          final isAdmin = customer?.role == 'ADMIN';
          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 520),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(product.name,
                        style: Theme.of(context).textTheme.headlineSmall),
                    Text(product.category +
                        (product.brand != null ? ' · ${product.brand}' : '')),
                    const SizedBox(height: 8),
                    Text(
                      'Giá: ${formatCurrency(product.price)}',
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: Colors.deepOrange,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text('Tồn kho: ${product.stock}'),
                    if (product.description != null &&
                        product.description!.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text(product.description!),
                    ],
                    const Spacer(),
                    if (!isAdmin)
                      _ActionRow(product: product, canOrder: canOrder),
                    if (isAdmin)
                      Row(
                        children: [
                          ElevatedButton.icon(
                            onPressed: () =>
                                _editProduct(context, ref, product),
                            icon: const Icon(Icons.edit),
                            label: const Text('Sửa'),
                          ),
                          const SizedBox(width: 12),
                          OutlinedButton.icon(
                            onPressed: () =>
                                _deleteProduct(context, ref, product.id),
                            icon: const Icon(Icons.delete, color: Colors.red),
                            label: const Text('Xóa'),
                          ),
                        ],
                      ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  Future<void> _editProduct(
      BuildContext context, WidgetRef ref, Product product) async {
    final result = await showProductFormDialog(
      context,
      initial: ProductFormResult(
        name: product.name,
        price: product.price,
        category: product.category,
        stock: product.stock,
        description: product.description,
        brand: product.brand,
        imageUrl: product.imageUrl,
      ),
    );
    if (result == null) return;
    final repo = ref.read(productRepositoryProvider);
    try {
      await repo.updateProduct(
        product.id,
        name: result.name,
        price: result.price,
        category: result.category,
        stock: result.stock,
        description: result.description,
        brand: result.brand,
        imageUrl: result.imageUrl,
      );
      ref.invalidate(productDetailProvider(product.id));
      ref.invalidate(productListProvider(const ProductQuery()));
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Đã lưu sản phẩm')));
        context.go('/products');
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Lỗi lưu: $e')));
      }
    }
  }

  Future<void> _deleteProduct(
      BuildContext context, WidgetRef ref, int id) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Xóa sản phẩm'),
        content: const Text('Bạn chắc chắn muốn xóa?'),
        actions: [
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(false),
              child: const Text('Hủy')),
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(true),
              child: const Text('Xóa')),
        ],
      ),
    );
    if (confirmed != true) return;
    final repo = ref.read(productRepositoryProvider);
    try {
      await repo.deleteProduct(id);
      ref.invalidate(productListProvider(const ProductQuery()));
      if (context.mounted) {
        context.go('/products');
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Lỗi xóa: $e')));
      }
    }
  }
}

class _ActionRow extends ConsumerStatefulWidget {
  const _ActionRow({required this.product, required this.canOrder});
  final Product product;
  final bool canOrder;

  @override
  ConsumerState<_ActionRow> createState() => _ActionRowState();
}

class _ActionRowState extends ConsumerState<_ActionRow> {
  int qty = 1;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            const Text('Số lượng:'),
            IconButton(
              icon: const Icon(Icons.remove_circle_outline),
              onPressed: qty > 1 ? () => setState(() => qty -= 1) : null,
            ),
            Text(qty.toString()),
            IconButton(
              icon: const Icon(Icons.add_circle_outline),
              onPressed: () => setState(() => qty += 1),
            ),
          ],
        ),
        Row(
          children: [
            Expanded(
              child: ElevatedButton(
                onPressed: widget.canOrder ? () => _addToCart(context) : null,
                child: const Text('Thêm vào giỏ'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: OutlinedButton(
                onPressed: widget.canOrder ? () => _buyNow(context) : null,
                child: const Text('Mua ngay'),
              ),
            ),
          ],
        ),
      ],
    );
  }

  void _addToCart(BuildContext context) {
    ref.read(cartProvider.notifier).add(widget.product, quantity: qty);
    ScaffoldMessenger.of(context)
        .showSnackBar(const SnackBar(content: Text('Đã thêm vào giỏ hàng')));
    if (context.mounted) {
      context.go('/products');
    }
  }

  Future<void> _buyNow(BuildContext context) async {
    final customer = ref.read(currentCustomerProvider);
    if (customer == null) return;
    final paymentMethod = await _confirmOrderDialog(
      context,
      customerName: customer.fullName,
      customerEmail: customer.email,
      shippingAddr: customer.address ?? 'Chưa có địa chỉ',
      total: widget.product.price * qty,
    );
    if (paymentMethod == null) return;
    final repo = ref.read(orderRepositoryProvider);
    try {
      await repo.createOrder(
        items: [
          {'product_id': widget.product.id, 'quantity': qty}
        ],
        shippingAddr: customer.address ?? 'Chưa có địa chỉ',
        paymentMethod: paymentMethod,
      );
      ref.invalidate(productDetailProvider(widget.product.id));
      ref.invalidate(productListProvider(const ProductQuery()));
      ref.invalidate(ordersProvider);
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Đã đặt hàng')));
        context.go('/products');
      }
    } catch (e) {
      if (context.mounted) {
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
}
