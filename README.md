# TaskDashboard - Offline-First App con React Native CLI

Aplicación simplificada tipo Trello/Asana que permite gestionar un listado de tareas con arquitectura fuertemente orientada a dar prioridad al modo fuera de línea (offline-first).

## Arquitectura Offline-First

La aplicación implementa una arquitectura **Offline-First real**. Esto significa que:
1. **La base de datos local (Realm) es la ÚNICA fuente de la verdad para la UI.** Ningún componente consume directamente datos de la red para renderizarse.
2. **La API externa solo existe para sincronización.** En el arranque de la app o mediante *Pull-to-refresh*, un servicio (`syncTasks`) obtiene los datos desde `dummyjson.com/todos` y actualiza la base de datos local insertando solo las tareas nuevas o combinando cambios.
3. **Las mutaciones de usuario son instantáneas.** Al alternar el estado de una tarea entre pendiente/completada, el cambio se escribe directamente en Realm, y los componentes visuales reaccionan automáticamente a la mutación en milisegundos.

### Separación de Estado (Dominio vs UI)
Hemos segregado estricta y deliberadamente el tipo de estado:
- **Estado de Dominio (Datos del negocio):** Gestionado de forma exclusiva por **Realm**. Las tareas, IDs y su estatus recaen en la base de datos local.
- **Estado de Interfaz de Usuario (UI):** Gestionado por **Redux Toolkit**. Contempla filtros activos (`all`, `completed`, `pending`) y estado de carga de la sincronización (`loading`, `refreshing`, `idle`, `error`). 
Esta separación garantiza que nuestra base de datos no contamine la lógica de negocio con variables visuales, y que Redux no almacene enormes colecciones de datos perdiendo el rendimiento del recolector de basura nativo.

## Justificación de Herramientas

### ¿Por qué Realm?
- **Eficiencia y rendimiento nativo:** Mapea los datos del disco directamente (zero-copy) mediante un motor escrito en C++. Esto elimina sobrecargas drásticas presentes en soluciones como AsyncStorage o SQLite estándar (via bridges pesados).
- **Reactividad automática:** `@realm/react` expone el hook `useQuery` que vuelve a renderizar instintivamente cualquier componente UI atado a una colección específica cuando los datos subyacentes cambian.
- **Ideal para Offline-First:** Cumple con la premisa de persistencia local robusta e hilo rápido de recuperación.

### ¿Por qué Redux Toolkit (RTK)?
- **Predictibilidad y DevTools:** Aporta reducers puros inmutables.
- **Bajo boilerplate:** En vez de utilizar Redux clásico que requería mucha ceremonia (actions, types exhaustivos), RTK simplifica la definición de `slices`.
- Al segmentar el estado global puramente a variables derivadas de navegación/visualización (como filtros), RTK brilla administrando ese scope global de la app de forma segura e inmutable.

## Mantenibilidad y Testeabilidad

### Mantenibilidad
- **Arquitectura de capas ligeras:** Los componentes visuales (como `TaskItem` y `DashboardScreen`) solo "ven" la UI. Los servicios estáticos como `TaskService` encapsulan los side-effects o mutaciones hacia Realm o APIs HTTP.
- **TypeScript Strict:** Imposibilita la regresión con datos mutantes y castiga el uso de variables "any", resultando en un autocompletado rígido de los modelos en toda la aplicación.
- **Componentes Nativos Encapsulados:**  `AvatarView` es un wrapper directo del componente nativo lo que hace el código en React legible y su lógica central nativa puede evolucionar en Objective-C/Swift o Java/Kotlin de manera independiente.

### Testeabilidad
Se utiliza **Jest** para cubrir exhaustivamente las reglas de negocio, aislando la lógica asíncrona y funcional:
- Testeo del **Redux UI Slice** para ver que los estados visuales mutan apropiadamente (por ejemplo, al cambiar los filtros).
- **Inyección o Mocking:** Se *mockean* las clases de `Realm` y llamadas asíncronas tipo `globalThis.fetch`.
- Los tests prueban si `syncTasks` inserta correctamente datos previendo cruces.
- Los tests cubren `toggleTaskStatus` para ratificar que la mutación se realiza sobre la instancia correcta dentro del callback `realm.write()`.

---

## Componente UI Nativo: AvatarView
Se desarrolló un componente personalizado que dibuja de forma eficiente el avatar de un usuario de manera 100% nativa.
- **Android:** Implementado en Kotlin sobre una subclase de `View`, administrado por un `SimpleViewManager`. Expone la prop `name` y re-dibuja dinámicamente sobre el canvas del sistema Android (Circle y Font Metrics).
- **iOS:** Implementado en Swift/Objective-C usando un `RCTViewManager`. Dibuja sobre el context CoreGraphics directamente al recibir actualizaciones de la prop `name`.


---

## Instalación y Ejecución

### Prerrequisitos
- Node.js (>= 18)
- Java Development Kit (JDK) 17+
- Android Studio / Xcode
- CocoaPods (`sudo gem install cocoapods`)

### Pasos

1. Instalar las dependencias de Node.js:
   ```bash
   npm install
   ```

2. Configurar el entorno nativo iOS:
   ```bash
   cd ios && pod install && cd ..
   ```

3. Ejecutar la aplicación:
   
   **Para Android:**
   ```bash
   npm run android
   ```
   **Para iOS:**
   ```bash
   npm run ios
   ```

4. Para ejecutar las pruebas unitarias:
   ```bash
   npm test
   ```
