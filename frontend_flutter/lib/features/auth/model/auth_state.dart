import 'user.dart';

enum AuthStatus { unknown, authenticated, unauthenticated }

class AuthState {
  const AuthState({
    required this.status,
    this.token,
    this.customer,
    this.error,
  });

  final AuthStatus status;
  final String? token;
  final Customer? customer;
  final String? error;

  AuthState copyWith({
    AuthStatus? status,
    String? token,
    Customer? customer,
    String? error,
  }) {
    return AuthState(
      status: status ?? this.status,
      token: token ?? this.token,
      customer: customer ?? this.customer,
      error: error,
    );
  }

  static const unknownState = AuthState(status: AuthStatus.unknown);
  static const signedOut = AuthState(status: AuthStatus.unauthenticated);
}
