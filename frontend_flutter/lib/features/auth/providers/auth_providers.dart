import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/dio_provider.dart';
import '../../../core/storage/token_storage.dart';
import '../data/auth_repository.dart';
import '../model/auth_state.dart';
import '../model/user.dart';

final tokenStorageProvider = Provider<TokenStorage>((ref) => TokenStorage());

final dioProvider =
    Provider((ref) => createDio(ref.read(tokenStorageProvider)));

final authRepositoryProvider = Provider(
  (ref) =>
      AuthRepository(ref.read(dioProvider), ref.read(tokenStorageProvider)),
);

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier(this.ref, this._repo, this._tokenStorage)
      : super(AuthState.unknownState) {
    _init();
  }

  final Ref ref;
  final AuthRepository _repo;
  final TokenStorage _tokenStorage;

  Future<void> _init() async {
    final token = await _tokenStorage.getToken();
    if (token == null) {
      state = AuthState.signedOut;
      return;
    }
    try {
      final customer = await _repo.fetchMe();
      state = AuthState(
          status: AuthStatus.authenticated, token: token, customer: customer);
    } catch (_) {
      state = AuthState.signedOut;
    }
  }

  Future<void> login(String email, String password) async {
    state = state.copyWith(status: AuthStatus.unknown, error: null);
    try {
      final result = await _repo.login(email: email, password: password);
      state = AuthState(
          status: AuthStatus.authenticated,
          token: result.$1,
          customer: result.$2);
    } catch (e) {
      state =
          AuthState(status: AuthStatus.unauthenticated, error: e.toString());
    }
  }

  Future<void> registerAndLogin({
    required String email,
    required String password,
    required String fullName,
    String? role,
  }) async {
    state = state.copyWith(status: AuthStatus.unknown, error: null);
    try {
      await _repo.register(
        email: email,
        password: password,
        fullName: fullName,
        role: role,
      );
      final result = await _repo.login(email: email, password: password);
      state = AuthState(
          status: AuthStatus.authenticated,
          token: result.$1,
          customer: result.$2);
    } catch (e) {
      state =
          AuthState(status: AuthStatus.unauthenticated, error: e.toString());
    }
  }

  Future<void> updateProfile({
    String? fullName,
    String? phoneNumber,
    String? address,
    String? city,
    String? postalCode,
  }) async {
    final current = state.customer;
    if (current == null) return;
    try {
      final updated = await _repo.updateCustomer(
        id: current.id,
        fullName: fullName,
        phoneNumber: phoneNumber,
        address: address,
        city: city,
        postalCode: postalCode,
      );
      state = state.copyWith(customer: updated, error: null);
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  Future<void> logout() async {
    await _repo.logout();
    state = AuthState.signedOut;
  }
}

final authNotifierProvider =
    StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
      ref, ref.read(authRepositoryProvider), ref.read(tokenStorageProvider));
});

final authStatusProvider = Provider<AuthStatus>((ref) {
  return ref.watch(authNotifierProvider.select((s) => s.status));
});

final currentCustomerProvider = Provider<Customer?>((ref) {
  return ref.watch(authNotifierProvider.select((s) => s.customer));
});
