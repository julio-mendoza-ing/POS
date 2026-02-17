class Producto {
  final String id;
  final String nombre;
  final String? descripcion;
  final String codigoQr;
  final String? codigoBarras;
  final String? sku;
  final double precioCompra;
  final double precioVenta;
  final int stock;
  final int stockMinimo;
  final String? categoria;
  final String? imagen;
  final bool activo;
  final DateTime created;
  final DateTime updated;

  Producto({
    required this.id,
    required this.nombre,
    this.descripcion,
    required this.codigoQr,
    this.codigoBarras,
    this.sku,
    required this.precioCompra,
    required this.precioVenta,
    required this.stock,
    required this.stockMinimo,
    this.categoria,
    this.imagen,
    required this.activo,
    required this.created,
    required this.updated,
  });

  factory Producto.fromJson(Map<String, dynamic> json) {
    return Producto(
      id: json['id'],
      nombre: json['nombre'],
      descripcion: json['descripcion'],
      codigoQr: json['codigo_qr'],
      codigoBarras: json['codigo_barras'],
      sku: json['sku'],
      precioCompra: (json['precio_compra'] as num).toDouble(),
      precioVenta: (json['precio_venta'] as num).toDouble(),
      stock: json['stock'],
      stockMinimo: json['stock_minimo'],
      categoria: json['categoria'],
      imagen: json['imagen'],
      activo: json['activo'] ?? true,
      created: DateTime.tryParse(json['created'].toString()) ?? DateTime.now(),
      updated: DateTime.tryParse(json['updated'].toString()) ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'nombre': nombre,
      'descripcion': descripcion,
      'codigo_qr': codigoQr,
      'codigo_barras': codigoBarras,
      'sku': sku,
      'precio_compra': precioCompra,
      'precio_venta': precioVenta,
      'stock': stock,
      'stock_minimo': stockMinimo,
      'categoria': categoria,
      'activo': activo,
    };
  }

  bool get bajStock => stock <= stockMinimo;
}
