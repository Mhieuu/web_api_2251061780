import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_providers.dart';
import '../data/product_repository.dart';
import '../model/product.dart';

@immutable
class ProductQuery {
  const ProductQuery({
    this.search,
    this.category,
    this.brand,
    this.minPrice,
    this.maxPrice,
  });

  final String? search;
  final String? category;
  final String? brand;
  final double? minPrice;
  final double? maxPrice;

  @override
  bool operator ==(Object other) {
    return other is ProductQuery &&
        other.search == search &&
        other.category == category &&
        other.brand == brand &&
        other.minPrice == minPrice &&
        other.maxPrice == maxPrice;
  }

  @override
  int get hashCode => Object.hash(search, category, brand, minPrice, maxPrice);
}

final productRepositoryProvider = Provider<ProductRepository>((ref) {
  return ProductRepository(ref.read(dioProvider));
});

final productListProvider = FutureProvider.autoDispose
    .family<List<Product>, ProductQuery>((ref, query) async {
  final repo = ref.read(productRepositoryProvider);
  return repo.fetchProducts(
    search: query.search,
    category: query.category,
    brand: query.brand,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
  );
});

final productDetailProvider =
    FutureProvider.autoDispose.family<Product, int>((ref, id) async {
  final repo = ref.read(productRepositoryProvider);
  return repo.fetchProduct(id);
});
