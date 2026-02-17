import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/venta.dart';
import '../models/producto.dart';

class CartNotifier extends StateNotifier<List<CartItem>> {
  CartNotifier() : super([]);

  void addItem(Producto product) {
    // Check if item exists
    final existingIndex =
        state.indexWhere((item) => item.productoId == product.id);

    if (existingIndex >= 0) {
      incrementItem(product.id);
    } else {
      state = [
        ...state,
        CartItem(
          productoId: product.id,
          nombre: product.nombre,
          precioUnitario: product.precioVenta,
        ),
      ];
    }
  }

  void removeItem(String productId) {
    state = state.where((item) => item.productoId != productId).toList();
  }

  void incrementItem(String productId) {
    state = [
      for (final item in state)
        if (item.productoId == productId)
          CartItem(
            productoId: item.productoId,
            nombre: item.nombre,
            precioUnitario: item.precioUnitario,
            cantidad: item.cantidad + 1,
          )
        else
          item,
    ];
  }

  void decrementItem(String productId) {
    final newState = <CartItem>[];
    for (final item in state) {
      if (item.productoId == productId) {
        if (item.cantidad > 1) {
          newState.add(CartItem(
            productoId: item.productoId,
            nombre: item.nombre,
            precioUnitario: item.precioUnitario,
            cantidad: item.cantidad - 1,
          ));
        }
        // If quantity becomes 0 (or 1->0), we don't add it back (remove)
        // Wait, logic above: if > 1 decrement. If == 1, it gets removed?
        // Usually decrement at 1 removes item or does nothing. Let's make it remove.
      } else {
        newState.add(item);
      }
    }
    state = newState;
  }

  void clear() {
    state = [];
  }
}

final cartProvider = StateNotifierProvider<CartNotifier, List<CartItem>>((ref) {
  return CartNotifier();
});

final cartTotalProvider = Provider<double>((ref) {
  final cart = ref.watch(cartProvider);
  return cart.fold(0, (sum, item) => sum + item.subtotal);
});
