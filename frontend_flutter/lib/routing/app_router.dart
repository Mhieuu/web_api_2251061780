import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../features/auth/model/auth_state.dart';
import '../features/auth/providers/auth_providers.dart';
import '../features/auth/view/login_screen.dart';
import '../features/auth/view/profile_screen.dart';
import '../features/cart/view/cart_screen.dart';
import '../features/products/view/products_screen.dart';
import '../features/products/view/product_detail_screen.dart';
import '../features/orders/view/order_list_screen.dart';

class GoRouterRefreshStream extends ChangeNotifier {
  GoRouterRefreshStream(Stream<AuthStatus> stream) {
    _subscription = stream.asBroadcastStream().listen((_) => notifyListeners());
  }
  late final StreamSubscription<AuthStatus> _subscription;

  @override
  void dispose() {
    _subscription.cancel();
    super.dispose();
  }
}

final routerProvider = Provider<GoRouter>((ref) {
  final authStatusStream = ref
      .watch(authNotifierProvider.notifier)
      .stream
      .map((state) => state.status);

  return GoRouter(
    initialLocation: '/products',
    refreshListenable: GoRouterRefreshStream(authStatusStream),
    redirect: (context, state) {
      final authStatus = ref.read(authStatusProvider);
      final loggingIn = state.uri.path == '/login';
      if (authStatus == AuthStatus.unauthenticated && !loggingIn) {
        return '/login';
      }
      if (authStatus == AuthStatus.authenticated && loggingIn) {
        return '/products';
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/profile',
        builder: (context, state) => const ProfileScreen(),
      ),
      GoRoute(
        path: '/cart',
        builder: (context, state) => const CartScreen(),
      ),
      GoRoute(
        path: '/orders',
        builder: (context, state) => const OrderListScreen(),
      ),
      GoRoute(
        path: '/products',
        builder: (context, state) => const ProductsScreen(),
      ),
      GoRoute(
        path: '/products/:id',
        builder: (context, state) {
          final id = int.parse(state.pathParameters['id']!);
          return ProductDetailScreen(productId: id);
        },
      ),
    ],
  );
});
