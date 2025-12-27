import '../../products/model/product.dart';

class OrderItemModel {
  const OrderItemModel({
    required this.product,
    required this.quantity,
    required this.price,
  });
  final Product product;
  final int quantity;
  final double price;

  factory OrderItemModel.fromJson(Map<String, dynamic> json) {
    double _toDouble(dynamic v) {
      if (v == null) return 0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0;
    }

    int _toInt(dynamic v) {
      if (v is int) return v;
      if (v is num) return v.toInt();
      return int.tryParse(v.toString()) ?? 0;
    }

    return OrderItemModel(
      product: Product.fromJson(json['product'] as Map<String, dynamic>),
      quantity: _toInt(json['quantity']),
      price: _toDouble(json['price']),
    );
  }
}

class OrderSummary {
  const OrderSummary({
    required this.id,
    required this.orderNumber,
    required this.total,
    required this.status,
    required this.paymentStatus,
    required this.createdAt,
    required this.items,
    required this.shippingAddr,
  });

  final int id;
  final String orderNumber;
  final double total;
  final String status;
  final String paymentStatus;
  final DateTime createdAt;
  final List<OrderItemModel> items;
  final String shippingAddr;

  factory OrderSummary.fromJson(Map<String, dynamic> json) {
    final items = (json['order_items'] as List<dynamic>?)
            ?.map((e) => OrderItemModel.fromJson(e as Map<String, dynamic>))
            .toList() ??
        <OrderItemModel>[];
    double _toDouble(dynamic v) {
      if (v == null) return 0;
      if (v is num) return v.toDouble();
      return double.tryParse(v.toString()) ?? 0;
    }

    return OrderSummary(
      id: json['id'] as int,
      orderNumber: json['order_number'] as String? ?? '',
      total: _toDouble(json['total']),
      status: json['status'] as String? ?? '',
      paymentStatus: json['payment_status'] as String? ?? '',
      createdAt: DateTime.parse(json['created_at'] as String),
      items: items,
      shippingAddr: json['shipping_addr'] as String? ?? '',
    );
  }
}
