import 'package:pocketbase/pocketbase.dart';

class PocketBaseService {
  static final PocketBaseService _instance = PocketBaseService._internal();
  factory PocketBaseService() => _instance;
  PocketBaseService._internal();

  late PocketBase pb;

  /// Inicializar conexión a PocketBase
  Future<void> initialize(String url) async {
    pb = PocketBase(url);
  }

  /// Verificar si está autenticado
  bool get isAuthenticated => pb.authStore.isValid;

  /// Obtener usuario actual
  RecordModel? get currentUser => pb.authStore.model;

  /// Login
  Future<RecordAuth> login(String email, String password) async {
    return await pb.collection('users').authWithPassword(email, password);
  }

  /// Logout
  void logout() {
    pb.authStore.clear();
  }

  // ============ PRODUCTOS ============

  /// Obtener todos los productos activos
  Future<List<RecordModel>> getProducts({bool? activo}) async {
    String filter = activo != null ? 'activo = $activo' : '';
    return await pb.collection('productos').getFullList(
          sort: '-created',
          filter: filter,
          expand: 'categoria',
        );
  }

  /// Buscar producto por código QR
  Future<RecordModel?> getProductByQR(String qrCode) async {
    try {
      final records = await pb.collection('productos').getList(
            filter: 'codigo_qr = "$qrCode"',
            expand: 'categoria',
          );
      return records.items.isNotEmpty ? records.items.first : null;
    } catch (e) {
      return null;
    }
  }

  /// Crear producto
  Future<RecordModel> createProduct(Map<String, dynamic> data) async {
    return await pb.collection('productos').create(body: data);
  }

  /// Actualizar producto
  Future<RecordModel> updateProduct(
      String id, Map<String, dynamic> data) async {
    return await pb.collection('productos').update(id, body: data);
  }

  /// Actualizar stock de producto
  Future<void> updateStock(String productId, int newStock) async {
    await pb.collection('productos').update(productId, body: {
      'stock': newStock,
    });
  }

  // ============ CATEGORÍAS ============

  Future<List<RecordModel>> getCategories() async {
    return await pb.collection('categorias').getFullList(sort: 'nombre');
  }

  // ============ CLIENTES ============

  Future<List<RecordModel>> getClients({bool? activo}) async {
    String filter = activo != null ? 'activo = $activo' : '';
    return await pb.collection('clientes').getFullList(
          sort: 'nombre',
          filter: filter,
        );
  }

  Future<RecordModel> createClient(Map<String, dynamic> data) async {
    return await pb.collection('clientes').create(body: data);
  }

  Future<RecordModel> updateClient(String id, Map<String, dynamic> data) async {
    return await pb.collection('clientes').update(id, body: data);
  }

  // ============ VENTAS ============

  /// Crear venta con items y pagos
  Future<RecordModel> createSale({
    required Map<String, dynamic> ventaData,
    required List<Map<String, dynamic>> items,
    required List<Map<String, dynamic>> pagos,
  }) async {
    // 1. Crear la venta
    final venta = await pb.collection('ventas').create(body: ventaData);

    // 2. Crear los items de la venta
    for (var item in items) {
      item['venta'] = venta.id;
      await pb.collection('ventas_items').create(body: item);

      // 3. Actualizar stock del producto
      final producto =
          await pb.collection('productos').getOne(item['producto']);
      await updateStock(
        item['producto'],
        ((producto.toJson()['stock'] as int) - (item['cantidad'] as int)),
      );
    }

    // 4. Crear los pagos
    for (var pago in pagos) {
      pago['venta'] = venta.id;
      await pb.collection('pagos').create(body: pago);
    }

    // 5. Si hay saldo pendiente y cliente, actualizar crédito
    if (ventaData['saldo_pendiente'] > 0 && ventaData['cliente'] != null) {
      await _createCreditoMovement(
        ventaData['cliente'],
        ventaData['saldo_pendiente'],
        'cargo',
        venta.id,
      );
    }

    return venta;
  }

  /// Obtener ventas con filtros
  Future<List<RecordModel>> getSales({
    String? vendedor,
    String? cliente,
    String? estado,
    DateTime? desde,
    DateTime? hasta,
  }) async {
    List<String> filters = [];

    if (vendedor != null) filters.add('vendedor = "$vendedor"');
    if (cliente != null) filters.add('cliente = "$cliente"');
    if (estado != null) filters.add('estado = "$estado"');
    if (desde != null) filters.add('fecha >= "${desde.toIso8601String()}"');
    if (hasta != null) filters.add('fecha <= "${hasta.toIso8601String()}"');

    return await pb.collection('ventas').getFullList(
          sort: '-fecha',
          filter: filters.isNotEmpty ? filters.join(' && ') : '',
          expand: 'vendedor,cliente',
        );
  }

  /// Obtener items de una venta
  Future<List<RecordModel>> getSaleItems(String ventaId) async {
    return await pb.collection('ventas_items').getFullList(
          filter: 'venta = "$ventaId"',
          expand: 'producto',
        );
  }

  /// Obtener pagos de una venta
  Future<List<RecordModel>> getSalePayments(String ventaId) async {
    return await pb.collection('pagos').getFullList(
          filter: 'venta = "$ventaId"',
          sort: 'fecha',
        );
  }

  // ============ PAGOS ============

  Future<RecordModel> addPayment(Map<String, dynamic> data) async {
    final pago = await pb.collection('pagos').create(body: data);

    // Actualizar total_pagado y saldo_pendiente de la venta
    final venta = await pb.collection('ventas').getOne(data['venta']);
    final totalPagado = (venta.toJson()['total_pagado'] as num).toDouble() +
        (data['monto'] as num);
    final saldoPendiente =
        (venta.toJson()['total'] as num).toDouble() - totalPagado;

    await pb.collection('ventas').update(data['venta'], body: {
      'total_pagado': totalPagado,
      'saldo_pendiente': saldoPendiente,
      'estado': saldoPendiente <= 0 ? 'completada' : 'pendiente_pago',
    });

    return pago;
  }

  // ============ CRÉDITOS ============

  Future<void> _createCreditoMovement(
    String clienteId,
    double monto,
    String tipo, // 'cargo' o 'abono'
    String? ventaId,
  ) async {
    final cliente = await pb.collection('clientes').getOne(clienteId);
    final saldoAnterior =
        (cliente.toJson()['saldo_pendiente'] as num).toDouble();
    final saldoNuevo =
        tipo == 'cargo' ? saldoAnterior + monto : saldoAnterior - monto;

    // Crear movimiento de crédito
    await pb.collection('creditos').create(body: {
      'cliente': clienteId,
      'venta': ventaId,
      'tipo': tipo,
      'monto': monto,
      'saldo_anterior': saldoAnterior,
      'saldo_nuevo': saldoNuevo,
      'fecha': DateTime.now().toIso8601String(),
    });

    // Actualizar saldo del cliente
    await pb.collection('clientes').update(clienteId, body: {
      'saldo_pendiente': saldoNuevo,
      'credito_disponible':
          (cliente.toJson()['limite_credito'] as num).toDouble() - saldoNuevo,
    });
  }

  Future<List<RecordModel>> getClientCredits(String clienteId) async {
    return await pb.collection('creditos').getFullList(
          filter: 'cliente = "$clienteId"',
          sort: '-fecha',
          expand: 'venta',
        );
  }

  // ============ NOTIFICACIONES ============

  Future<List<RecordModel>> getNotifications({bool? leida}) async {
    String filter = leida != null ? 'leida = $leida' : '';
    return await pb.collection('notificaciones').getFullList(
          sort: '-created',
          filter: filter,
        );
  }

  Future<void> markNotificationAsRead(String id) async {
    await pb.collection('notificaciones').update(id, body: {'leida': true});
  }

  /// Generar folio único
  String generateFolio() {
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final random = (timestamp % 1000).toString().padLeft(3, '0');
    return 'V-${timestamp.toString().substring(7)}$random';
  }
}
