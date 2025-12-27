import 'package:dio/dio.dart';
import '../model/product.dart';

class ProductRepository {
  ProductRepository(this._dio);
  final Dio _dio;

  Future<List<Product>> fetchProducts({
    String? search,
    String? category,
    String? brand,
    double? minPrice,
    double? maxPrice,
    int page = 1,
    int limit = 20,
  }) async {
    final res = await _dio.get('/products', queryParameters: {
      if (search != null && search.isNotEmpty) 'search': search,
      if (category != null && category.isNotEmpty) 'category': category,
      if (brand != null && brand.isNotEmpty) 'brand': brand,
      if (minPrice != null) 'min_price': minPrice,
      if (maxPrice != null) 'max_price': maxPrice,
      'page': page,
      'limit': limit,
    });
    final data = res.data as Map<String, dynamic>;
    final items = data['data']['products'] as List<dynamic>;
    return items
        .map((p) => Product.fromJson(p as Map<String, dynamic>))
        .toList();
  }

  Future<Product> fetchProduct(int id) async {
    final res = await _dio.get('/products/$id');
    final data = res.data as Map<String, dynamic>;
    return Product.fromJson(data['data']['product'] as Map<String, dynamic>);
  }

  Future<Product> createProduct({
    required String name,
    required double price,
    required String category,
    required int stock,
    String? description,
    String? brand,
    String? imageUrl,
    double? rating,
    int? reviewCount,
    bool? isAvailable,
  }) async {
    final res = await _dio.post('/products', data: {
      'name': name,
      'price': price,
      'category': category,
      'stock': stock,
      if (description != null) 'description': description,
      if (brand != null) 'brand': brand,
      if (imageUrl != null) 'image_url': imageUrl,
      if (rating != null) 'rating': rating,
      if (reviewCount != null) 'review_count': reviewCount,
      if (isAvailable != null) 'is_available': isAvailable,
    });
    final data = res.data as Map<String, dynamic>;
    return Product.fromJson(data['data']['product'] as Map<String, dynamic>);
  }

  Future<Product> updateProduct(
    int id, {
    String? name,
    double? price,
    String? category,
    int? stock,
    String? description,
    String? brand,
    String? imageUrl,
    double? rating,
    int? reviewCount,
    bool? isAvailable,
  }) async {
    final res = await _dio.put('/products/$id', data: {
      if (name != null) 'name': name,
      if (price != null) 'price': price,
      if (category != null) 'category': category,
      if (stock != null) 'stock': stock,
      if (description != null) 'description': description,
      if (brand != null) 'brand': brand,
      if (imageUrl != null) 'image_url': imageUrl,
      if (rating != null) 'rating': rating,
      if (reviewCount != null) 'review_count': reviewCount,
      if (isAvailable != null) 'is_available': isAvailable,
    });
    final data = res.data as Map<String, dynamic>;
    return Product.fromJson(data['data']['product'] as Map<String, dynamic>);
  }

  Future<void> deleteProduct(int id) async {
    await _dio.delete('/products/$id');
  }
}
