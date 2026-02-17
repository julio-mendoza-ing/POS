import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/venta.dart';
import '../services/pocketbase_service.dart';

final ventasProvider = FutureProvider<List<Venta>>((ref) async {
  final pb = PocketBaseService();
  final records = await pb.getSales();
  return records.map((r) => Venta.fromJson(r.toJson())).toList();
});
