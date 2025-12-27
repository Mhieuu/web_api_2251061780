class Product {
  const Product({
    required this.id,
    required this.name,
    required this.category,
    required this.price,
    required this.stock,
    this.description,
    this.brand,
    this.imageUrl,
    this.rating = 0,
    this.reviewCount = 0,
    this.isAvailable = true,
  });

  final int id;
  final String name;
  final String category;
  final double price;
  final int stock;
  final String? description;
  final String? brand;
  final String? imageUrl;
  final double rating;
  final int reviewCount;
  final bool isAvailable;

  factory Product.fromJson(Map<String, dynamic> json) {
    double _toDouble(dynamic v) {
      if (v == null) return 0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0;
    }

    return Product(
      id: json['id'] as int,
      name: json['name'] as String? ?? '',
      category: json['category'] as String? ?? '',
      price: _toDouble(json['price']),
      stock: (json['stock'] as num?)?.toInt() ?? 0,
      description: json['description'] as String?,
      brand: json['brand'] as String?,
      imageUrl: json['image_url'] as String?,
      rating: _toDouble(json['rating']),
      reviewCount: (json['review_count'] as num?)?.toInt() ?? 0,
      isAvailable: json['is_available'] as bool? ?? true,
    );
  }
}
