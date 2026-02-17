import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/producto.dart';
import '../services/pocketbase_service.dart';

final productosProvider = FutureProvider<List<Producto>>((ref) async {
  final pb = PocketBaseService();
  final records = await pb.getProducts(activo: true);
  return records.map((r) => Producto.fromJson(r.toJson())).toList();
});

class ProductoNotifier extends StateNotifier<AsyncValue<void>> {
  ProductoNotifier(this.ref) : super(const AsyncValue.data(null));

  final Ref ref;

  Future<void> addProducto(Map<String, dynamic> data) async {
    state = const AsyncValue.loading();
    try {
      final pb = PocketBaseService();
      await pb.createProduct(data);
      ref.invalidate(productosProvider);
      state = const AsyncValue.data(null);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> updateProducto(String id, Map<String, dynamic> data) async {
    state = const AsyncValue.loading();
    try {
      final pb = PocketBaseService();
      await pb.updateProduct(id, data);
      ref.invalidate(productosProvider);
      state = const AsyncValue.data(null);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}

final productoNotifierProvider =
    StateNotifierProvider<ProductoNotifier, AsyncValue<void>>((ref) {
  return ProductoNotifier(ref);
});
