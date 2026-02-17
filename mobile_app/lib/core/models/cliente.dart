class Cliente {
  final String id;
  final String nombre;
  final String? telefono;
  final String? email;
  final String? direccion;
  final double limiteCredito;
  final double creditoDisponible;
  final double saldoPendiente;
  final bool activo;
  final String? notas;

  Cliente({
    required this.id,
    required this.nombre,
    this.telefono,
    this.email,
    this.direccion,
    required this.limiteCredito,
    required this.creditoDisponible,
    required this.saldoPendiente,
    required this.activo,
    this.notas,
  });

  factory Cliente.fromJson(Map<String, dynamic> json) {
    return Cliente(
      id: json['id'],
      nombre: json['nombre'],
      telefono: json['telefono'],
      email: json['email'],
      direccion: json['direccion'],
      limiteCredito: (json['limite_credito'] as num?)?.toDouble() ?? 0,
      creditoDisponible: (json['credito_disponible'] as num?)?.toDouble() ?? 0,
      saldoPendiente: (json['saldo_pendiente'] as num?)?.toDouble() ?? 0,
      activo: json['activo'] ?? true,
      notas: json['notas'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'nombre': nombre,
      'telefono': telefono,
      'email': email,
      'direccion': direccion,
      'limite_credito': limiteCredito,
      'credito_disponible': creditoDisponible,
      'saldo_pendiente': saldoPendiente,
      'activo': activo,
      'notas': notas,
    };
  }

  bool get tieneLimiteDisponible => creditoDisponible > 0;
  double get porcentajeCredito => limiteCredito > 0 
      ? ((limiteCredito - creditoDisponible) / limiteCredito) * 100 
      : 0;
}
