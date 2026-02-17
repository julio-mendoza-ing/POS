class CartItem {
  final String productoId;
  final String nombre;
  final double precioUnitario;
  int cantidad;

  CartItem({
    required this.productoId,
    required this.nombre,
    required this.precioUnitario,
    this.cantidad = 1,
  });

  double get subtotal => precioUnitario * cantidad;

  void incrementar() => cantidad++;
  void decrementar() {
    if (cantidad > 1) cantidad--;
  }
}

class Venta {
  final String? id;
  final String folio;
  final DateTime fecha;
  final double subtotal;
  final double impuestos;
  final double descuento;
  final double total;
  final double totalPagado;
  final double saldoPendiente;
  final String estado; // completada, pendiente_pago, cancelada
  final String vendedor;
  final String? cliente;
  final String? notas;
  final List<CartItem> items;

  Venta({
    this.id,
    required this.folio,
    required this.fecha,
    required this.subtotal,
    this.impuestos = 0,
    this.descuento = 0,
    required this.total,
    this.totalPagado = 0,
    required this.saldoPendiente,
    this.estado = 'pendiente_pago',
    required this.vendedor,
    this.cliente,
    this.notas,
    this.items = const [],
  });

  factory Venta.fromJson(Map<String, dynamic> json) {
    return Venta(
      id: json['id'],
      folio: json['folio'],
      fecha: DateTime.tryParse(json['fecha'].toString()) ?? DateTime.now(),
      subtotal: (json['subtotal'] as num).toDouble(),
      impuestos: (json['impuestos'] as num?)?.toDouble() ?? 0,
      descuento: (json['descuento'] as num?)?.toDouble() ?? 0,
      total: (json['total'] as num).toDouble(),
      totalPagado: (json['total_pagado'] as num?)?.toDouble() ?? 0,
      saldoPendiente: (json['saldo_pendiente'] as num).toDouble(),
      estado: json['estado'],
      vendedor: json['vendedor'],
      cliente: json['cliente'],
      notas: json['notas'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'folio': folio,
      'fecha': fecha.toIso8601String(),
      'subtotal': subtotal,
      'impuestos': impuestos,
      'descuento': descuento,
      'total': total,
      'total_pagado': totalPagado,
      'saldo_pendiente': saldoPendiente,
      'estado': estado,
      'vendedor': vendedor,
      'cliente': cliente,
      'notas': notas,
    };
  }
}

class Pago {
  final String? id;
  final String venta;
  final DateTime fecha;
  final double monto;
  final String metodoPago; // efectivo, tarjeta, transferencia
  final String? referencia;
  final String? notas;

  Pago({
    this.id,
    required this.venta,
    required this.fecha,
    required this.monto,
    required this.metodoPago,
    this.referencia,
    this.notas,
  });

  factory Pago.fromJson(Map<String, dynamic> json) {
    return Pago(
      id: json['id'],
      venta: json['venta'],
      fecha: DateTime.tryParse(json['fecha'].toString()) ?? DateTime.now(),
      monto: (json['monto'] as num).toDouble(),
      metodoPago: json['metodo_pago'],
      referencia: json['referencia'],
      notas: json['notas'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'venta': venta,
      'fecha': fecha.toIso8601String(),
      'monto': monto,
      'metodo_pago': metodoPago,
      'referencia': referencia,
      'notas': notas,
    };
  }
}
