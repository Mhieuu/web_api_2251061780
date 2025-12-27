import 'package:dio/dio.dart';
import '../model/user.dart';
import '../../../core/storage/token_storage.dart';

class AuthRepository {
  AuthRepository(this._dio, this._tokenStorage);

  final Dio _dio;
  final TokenStorage _tokenStorage;

  Future<Customer> register({
    required String email,
    required String password,
    required String fullName,
    String? role,
    String? phone,
    String? address,
  }) async {
    final res = await _dio.post('/auth/register', data: {
      'email': email,
      'password': password,
      'full_name': fullName,
      if (role != null) 'role': role,
      if (phone != null) 'phone_number': phone,
      if (address != null) 'address': address,
    });
    final data = res.data as Map<String, dynamic>;
    return Customer.fromJson(data['data']['customer'] as Map<String, dynamic>);
  }

  Future<(String token, Customer customer)> login({
    required String email,
    required String password,
  }) async {
    final res = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
    final data = res.data as Map<String, dynamic>;
    final token = data['data']['token'] as String;
    final customer =
        Customer.fromJson(data['data']['customer'] as Map<String, dynamic>);
    await _tokenStorage.saveToken(token);
    return (token, customer);
  }

  Future<void> logout() async {
    await _tokenStorage.clear();
  }

  Future<Customer> fetchMe() async {
    final res = await _dio.get('/auth/me');
    final data = res.data as Map<String, dynamic>;
    return Customer.fromJson(data['data']['customer'] as Map<String, dynamic>);
  }

  Future<Customer> updateCustomer({
    required int id,
    String? fullName,
    String? phoneNumber,
    String? address,
    String? city,
    String? postalCode,
  }) async {
    final res = await _dio.put('/customers/$id', data: {
      if (fullName != null) 'full_name': fullName,
      if (phoneNumber != null) 'phone_number': phoneNumber,
      if (address != null) 'address': address,
      if (city != null) 'city': city,
      if (postalCode != null) 'postal_code': postalCode,
    });
    final data = res.data as Map<String, dynamic>;
    return Customer.fromJson(data['data']['customer'] as Map<String, dynamic>);
  }
}
