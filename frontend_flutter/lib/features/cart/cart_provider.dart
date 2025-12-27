import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../products/model/product.dart';

class CartItem {
  CartItem({required this.product, required this.quantity});
  final Product product;
  final int quantity;

  CartItem copyWith({int? quantity}) =>
      CartItem(product: product, quantity: quantity ?? this.quantity);
}

class CartNotifier extends StateNotifier<List<CartItem>> {
  CartNotifier() : super(const []);

  void add(Product product, {int quantity = 1}) {
    final existingIndex = state.indexWhere((e) => e.product.id == product.id);
    if (existingIndex >= 0) {
      final current = state[existingIndex];
      final updated = current.copyWith(quantity: current.quantity + quantity);
      final list = [...state];
      list[existingIndex] = updated;
      state = list;
    } else {
      state = [...state, CartItem(product: product, quantity: quantity)];
    }
  }

  void updateQuantity(int productId, int quantity) {
    if (quantity <= 0) {
      remove(productId);
      return;
    }
    final idx = state.indexWhere((e) => e.product.id == productId);
    if (idx >= 0) {
      final list = [...state];
      list[idx] = list[idx].copyWith(quantity: quantity);
      state = list;
    }
  }

  void remove(int productId) {
    state = state.where((e) => e.product.id != productId).toList();
  }

  void clear() {
    state = const [];
  }
}

final cartProvider = StateNotifierProvider<CartNotifier, List<CartItem>>(
    (ref) => CartNotifier());
