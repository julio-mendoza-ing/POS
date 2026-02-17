import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/cliente.dart';
import '../services/pocketbase_service.dart';

final clientesProvider = FutureProvider<List<Cliente>>((ref) async {
  final pb = PocketBaseService();
  final records = await pb.getClients(activo: true);
  return records.map((r) => Cliente.fromJson(r.toJson())).toList();
});

class ClienteNotifier extends StateNotifier<AsyncValue<void>> {
  ClienteNotifier(this.ref) : super(const AsyncValue.data(null));

  final Ref ref;

  Future<void> addCliente(Map<String, dynamic> data) async {
    state = const AsyncValue.loading();
    try {
      final pb = PocketBaseService();
      await pb.createClient(data);
      ref.invalidate(clientesProvider);
      state = const AsyncValue.data(null);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> updateCliente(String id, Map<String, dynamic> data) async {
    state = const AsyncValue.loading();
    try {
      final pb = PocketBaseService();
      await pb.updateClient(id, data);
      ref.invalidate(clientesProvider);
      state = const AsyncValue.data(null);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}

final clienteNotifierProvider =
    StateNotifierProvider<ClienteNotifier, AsyncValue<void>>((ref) {
  return ClienteNotifier(ref);
});
