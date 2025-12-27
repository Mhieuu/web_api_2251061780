import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/format/currency.dart';
import '../../auth/providers/auth_providers.dart';
import '../../cart/cart_provider.dart';
import '../model/product.dart';
import '../providers/product_providers.dart';
import 'product_form_dialog.dart';

class ProductsScreen extends ConsumerStatefulWidget {
  const ProductsScreen({super.key});

  @override
  ConsumerState<ProductsScreen> createState() => _ProductsScreenState();
}

class _ProductsScreenState extends ConsumerState<ProductsScreen> {
  String _search = '';
  String _category = '';
  String _brand = '';
  String _minPrice = '';
  String _maxPrice = '';

  double? _toDouble(String v) {
    if (v.trim().isEmpty) return null;
    return double.tryParse(v.trim());
  }

  Future<void> _createProduct(BuildContext context, WidgetRef ref) async {
    final result = await showProductFormDialog(context);
    if (result == null) return;
    final repo = ref.read(productRepositoryProvider);
    try {
      await repo.createProduct(
        name: result.name,
        price: result.price,
        category: result.category,
        stock: result.stock,
        description: result.description,
        brand: result.brand,
        imageUrl: result.imageUrl,
      );
      ref.invalidate(productListProvider(const ProductQuery()));
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(const SnackBar(content: Text('Đã thêm sản phẩm')));
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Lỗi thêm: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final query = ProductQuery(
      search: _search.isEmpty ? null : _search,
      category: _category.isEmpty ? null : _category,
      brand: _brand.isEmpty ? null : _brand,
      minPrice: _toDouble(_minPrice),
      maxPrice: _toDouble(_maxPrice),
    );
    final productsAsync = ref.watch(productListProvider(query));
    final customer = ref.watch(currentCustomerProvider);
    final isAdmin = customer?.role == 'ADMIN';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Sản phẩm'),
        actions: [
          IconButton(
            onPressed: () => context.go('/orders'),
            icon: const Icon(Icons.receipt_long_outlined),
            tooltip: 'Đơn hàng',
          ),
          IconButton(
            onPressed: () => context.go('/cart'),
            icon: const Icon(Icons.shopping_cart_outlined),
            tooltip: 'Giỏ hàng',
          ),
          if (customer != null)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  IconButton(
                    onPressed: () => context.go('/profile'),
                    icon: const Icon(Icons.person_outline),
                    tooltip: 'Hồ sơ',
                  ),
                  const SizedBox(width: 4),
                  Text(customer.email),
                ],
              ),
            ),
          IconButton(
            onPressed: () => ref.read(authNotifierProvider.notifier).logout(),
            tooltip: 'Đăng xuất',
            icon: const Icon(Icons.logout),
          )
        ],
      ),
      floatingActionButton: isAdmin
          ? FloatingActionButton(
              onPressed: () => _createProduct(context, ref),
              child: const Icon(Icons.add),
            )
          : null,
      body: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: Column(
              children: [
                TextField(
                  decoration: const InputDecoration(
                    prefixIcon: Icon(Icons.search),
                    hintText: 'Tìm kiếm sản phẩm',
                  ),
                  onChanged: (value) => setState(() => _search = value),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        decoration: const InputDecoration(
                            labelText: 'Danh mục (mặt hàng)'),
                        onChanged: (v) => setState(() => _category = v),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        decoration:
                            const InputDecoration(labelText: 'Thương hiệu'),
                        onChanged: (v) => setState(() => _brand = v),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        decoration: const InputDecoration(labelText: 'Giá từ'),
                        keyboardType: TextInputType.number,
                        onChanged: (v) => setState(() => _minPrice = v),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        decoration: const InputDecoration(labelText: 'Giá đến'),
                        keyboardType: TextInputType.number,
                        onChanged: (v) => setState(() => _maxPrice = v),
                      ),
                    ),
                    IconButton(
                      tooltip: 'Xóa bộ lọc',
                      onPressed: () {
                        setState(() {
                          _search = '';
                          _category = '';
                          _brand = '';
                          _minPrice = '';
                          _maxPrice = '';
                        });
                      },
                      icon: const Icon(Icons.clear_all),
                    )
                  ],
                ),
                const SizedBox(height: 12),
                Expanded(
                  child: productsAsync.when(
                    data: (products) => _ProductsList(products: products),
                    loading: () =>
                        const Center(child: CircularProgressIndicator()),
                    error: (err, _) => Center(child: Text('Lỗi: $err')),
                  ),
                )
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ProductsList extends ConsumerWidget {
  const _ProductsList({required this.products});
  final List<Product> products;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final customer = ref.watch(currentCustomerProvider);
    final isAdmin = customer?.role == 'ADMIN';
    if (products.isEmpty) {
      return const Center(child: Text('Không có sản phẩm'));
    }
    return ListView.separated(
      itemCount: products.length,
      separatorBuilder: (_, __) => const Divider(height: 1),
      itemBuilder: (context, index) {
        final product = products[index];
        return ListTile(
          title: Text(product.name),
          subtitle: Text(
              '${product.category}${product.brand != null ? ' · ${product.brand}' : ''}'),
          trailing: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(
                formatCurrency(product.price),
                style: const TextStyle(
                  fontWeight: FontWeight.w700,
                  color: Colors.deepOrange,
                ),
              ),
              Text('Tồn: ${product.stock}')
            ],
          ),
          onTap: () => context.go('/products/${product.id}'),
          onLongPress:
              isAdmin ? () => _quickAddStock(context, ref, product) : null,
        );
      },
    );
  }
}

void _quickAddStock(
    BuildContext context, WidgetRef ref, Product product) async {
  final repo = ref.read(productRepositoryProvider);
  try {
    await repo.updateProduct(product.id, stock: product.stock + 1);
    ref.invalidate(productListProvider(const ProductQuery()));
    if (context.mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Đã +1 tồn kho')));
    }
  } catch (e) {
    if (context.mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text('Lỗi cập nhật: $e')));
    }
  }
}
