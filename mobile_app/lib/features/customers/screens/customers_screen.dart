import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/providers/clientes_provider.dart';

class CustomersScreen extends ConsumerWidget {
  const CustomersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final clientesAsync = ref.watch(clientesProvider);

    return Scaffold(
      body: clientesAsync.when(
        data: (clientes) => ListView.builder(
          itemCount: clientes.length,
          itemBuilder: (context, index) {
            final cliente = clientes[index];
            return ListTile(
              leading: CircleAvatar(
                child: Text(cliente.nombre[0].toUpperCase()),
              ),
              title: Text(cliente.nombre),
              subtitle:
                  Text(cliente.email ?? cliente.telefono ?? 'Sin contacto'),
              trailing: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    '\$${cliente.saldoPendiente.toStringAsFixed(2)}',
                    style: TextStyle(
                      color: cliente.saldoPendiente > 0
                          ? Colors.red
                          : Colors.green,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const Text('Saldo', style: TextStyle(fontSize: 10)),
                ],
              ),
              onTap: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('Detalle cliente: Próximamente')),
                );
              },
            );
          },
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Agregar cliente: Próximamente')),
          );
        },
        child: const Icon(Icons.person_add),
      ),
    );
  }
}
