# Flutter App - Sistema POS Mobile

## Instalación de Flutter

### Paso 1: Descargar Flutter SDK

1. Ve a: https://docs.flutter.dev/get-started/install/windows
2. Descarga el Flutter SDK para Windows
3. Extrae el archivo ZIP en `C:\src\flutter`

### Paso 2: Agregar Flutter al PATH

```powershell
# Ejecutar como Administrador
[Environment]::SetEnvironmentVariable(
    "Path",
    [Environment]::GetEnvironmentVariable("Path", "Machine") + ";C:\src\flutter\bin",
    "Machine"
)
```

**O manualmente:**
1. Busca "Variables de entorno" en Windows
2. En "Variables del sistema", busca `Path`
3. Agrega: `C:\src\flutter\bin`

### Paso 3: Ejecutar flutter doctor

```bash
flutter doctor
```

Esto verificará e instalará las dependencias necesarias.

### Paso 4: Aceptar licencias de Android

```bash
flutter doctor --android-licenses
```

---

## Inicializar Proyecto

Una vez instalado Flutter, ejecuta:

```bash
cd C:\Users\ratam\OneDrive\Escritorio\POS
flutter create --org com.poslocal --project-name mobile_app --platforms android,ios mobile_app
cd mobile_app
```

---

## Configurar Dependencias

Edita `pubspec.yaml` y agrega:

```yaml
dependencies:
  flutter:
    sdk: flutter
  
  # Core
  pocketbase: ^0.18.0
  
  # State Management
  flutter_riverpod: ^2.4.0
  
  # QR Scanner
  qr_code_scanner: ^1.0.1
  mobile_scanner: ^3.5.0
  
  # Local Database
  sembast: ^3.7.0
  path_provider: ^2.1.0
  
  # PDF & Printing
  pdf: ^3.10.0
  printing: ^5.12.0
  
  # Utils
  intl: ^0.19.0
  uuid: ^4.0.0
  
  # UI
  cupertino_icons: ^1.0.2
  flutter_svg: ^2.0.0
```

Luego ejecuta:

```bash
flutter pub get
```

---

## Estructura del Proyecto

```
lib/
├── main.dart
├── core/
│   ├── constants/
│   │   ├── app_colors.dart
│   │   └── app_routes.dart
│   ├── models/
│   │   ├── producto.dart
│   │   ├── venta.dart
│   │   ├── cliente.dart
│   │   └── pago.dart
│   ├── services/
│   │   ├── pocketbase_service.dart
│   │   ├── sync_service.dart
│   │   ├── receipt_service.dart
│   │   └── storage_service.dart
│   └── providers/
│       ├── auth_provider.dart
│       └── productos_provider.dart
├── features/
│   ├── auth/
│   │   ├── screens/
│   │   │   └── login_screen.dart
│   │   └── widgets/
│   ├── pos/
│   │   ├── screens/
│   │   │   ├── pos_screen.dart
│   │   │   ├── payment_screen.dart
│   │   │   └── receipt_screen.dart
│   │   └── widgets/
│   │       ├── product_card.dart
│   │       └── cart_item.dart
│   ├── inventory/
│   │   ├── screens/
│   │   │   ├── inventory_screen.dart
│   │   │   └── product_detail_screen.dart
│   │   └── widgets/
│   ├── customers/
│   │   ├── screens/
│   │   │   ├── customers_screen.dart
│   │   │   └── customer_credit_screen.dart
│   │   └── widgets/
│   └── reports/
│       ├── screens/
│       │   └── sales_report_screen.dart
│       └── widgets/
└── shared/
    └── widgets/
        ├── custom_button.dart
        ├── loading_indicator.dart
        └── error_widget.dart
```

---

## Configuración de Android

Edita `android/app/build.gradle`:

```gradle
android {
    compileSdkVersion 34
    
    defaultConfig {
        applicationId "com.poslocal.mobile_app"
        minSdkVersion 21
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

---

## Permisos Necesarios

Edita `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
    <!-- Permisos -->
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.CAMERA"/>
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"/>
    
    <application>
        <!-- ... -->
    </application>
</manifest>
```

---

## Ejecutar en Modo Debug

```bash
# Conecta un dispositivo Android o inicia un emulador
flutter devices

# Ejecutar app
flutter run
```

---

## Build APK para Pruebas

```bash
flutter build apk --debug
```

El APK estará en: `build/app/outputs/flutter-apk/app-debug.apk`

---

## Próximos Pasos

1. ✅ Instalar Flutter SDK
2. ✅ Inicializar proyecto
3. ✅ Configurar dependencias
4. ⏭️ Implementar servicios core
5. ⏭️ Crear pantallas principales
6. ⏭️ Integrar con PocketBase

Consulta los archivos en `lib/core/services/` para la implementación.
