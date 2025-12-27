class Customer {
  const Customer({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    this.phoneNumber,
    this.address,
    this.city,
    this.postalCode,
  });

  final int id;
  final String fullName;
  final String email;
  final String role;
  final String? phoneNumber;
  final String? address;
  final String? city;
  final String? postalCode;

  factory Customer.fromJson(Map<String, dynamic> json) {
    return Customer(
      id: json['id'] as int,
      fullName: json['full_name'] as String? ?? '',
      email: json['email'] as String? ?? '',
      role: json['role'] as String? ?? '',
      phoneNumber: json['phone_number'] as String?,
      address: json['address'] as String?,
      city: json['city'] as String?,
      postalCode: json['postal_code'] as String?,
    );
  }
}
