import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/ventas_provider.dart';
import 'package:intl/intl.dart';

class ReportsScreen extends ConsumerWidget {
  const ReportsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ventasAsync = ref.watch(ventasProvider);

    return Scaffold(
      body: ventasAsync.when(
        data: (ventas) {
          if (ventas.isEmpty) {
            return const Center(child: Text('No hay ventas registradas'));
          }

          final totalVentas = ventas.fold(0.0, (sum, v) => sum + v.total);
          final cantidadVentas = ventas.length;

          return Column(
            children: [
              // Summary Card
              Card(
                margin: const EdgeInsets.all(16),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      Column(
                        children: [
                          const Text('Ventas Totales',
                              style: TextStyle(color: Colors.grey)),
                          const SizedBox(height: 8),
                          Text('\$${totalVentas.toStringAsFixed(2)}',
                              style: Theme.of(context)
                                  .textTheme
                                  .headlineSmall
                                  ?.copyWith(fontWeight: FontWeight.bold)),
                        ],
                      ),
                      Column(
                        children: [
                          const Text('# Transacciones',
                              style: TextStyle(color: Colors.grey)),
                          const SizedBox(height: 8),
                          Text('$cantidadVentas',
                              style: Theme.of(context)
                                  .textTheme
                                  .headlineSmall
                                  ?.copyWith(fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              const Divider(),
              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Align(
                  alignment: Alignment
                      .centerLeft, // Corrected logic? alignment is widget property, Align is widget.
                  child: Text('Ventas Recientes',
                      style:
                          TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                ),
              ),

              Expanded(
                child: ListView.builder(
                  itemCount: ventas.length,
                  itemBuilder: (context, index) {
                    final venta = ventas[index];
                    return ListTile(
                      title: Text(venta.folio),
                      subtitle: Text(
                          DateFormat('dd/MM/yyyy HH:mm').format(venta.fecha)),
                      trailing: Text('\$${venta.total.toStringAsFixed(2)}',
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 16)),
                      leading: Icon(
                        venta.estado == 'completada'
                            ? Icons.check_circle
                            : Icons.pending,
                        color: venta.estado == 'completada'
                            ? Colors.green
                            : Colors.orange,
                      ),
                    );
                  },
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
      ),
    );
  }
}
