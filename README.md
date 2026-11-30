# Examen  — Programación de Componentes (React + Firebase + Android APK)

* **Estudiante:** Oscar Leal
* **Asignatura:** Programación de Componentes
* **Repositorio GitHub:** https://github.com/Olealmendez/examen-componentes-react
* **Despliegue Web (Netlify):** https://examen-componentes-oscar-leal.netlify.app

---

## 1. Descripción General de la Arquitectura

Aplicación web desarrollada bajo arquitectura **Single Page Application (SPA)** con **React**, estilizada mediante **Bootstrap / React-Bootstrap** y conectada a servicios cloud de **Firebase** y APIs REST externas con **Axios**.

El enrutamiento se gestiona con `react-router-dom` mediante rutas estáticas (`/`, `/ejercicio2`, `/ejercicio3`) y rutas parametrizadas (`/producto/:id`), permitiendo evaluar cada ejercicio de manera independiente desde una barra de navegación unificada.

---

## 2. Estructura de Carpetas del Proyecto

```text
examen-componentes-react/
├── apk/
│   └── ExamenReact-firmado.apk          # Paquete Android compilado, firmado y optimizado
├── build/                               # Compilación web optimizada para producción (HTML, CSS, JS)
├── public/
│   ├── _redirects                       # Regla de redirección SPA para Netlify
│   └── index.html
├── src/
│   ├── services/
│   │   └── firebase.js                  # Inicialización centralizada de Firestore, Auth y Storage
│   ├── components/
│   │   ├── NavbarMenu.jsx               # Barra de navegación responsiva con Bootstrap
│   │   ├── ejercicio1/
│   │   │   ├── ListaProductos.jsx       # Componente Padre de Clase (state, setState, map, axios)
│   │   │   ├── ProductoItem.jsx         # Componente Hijo funcional (props y callback al padre)
│   │   │   └── ProductoDetalle.jsx      # Vista dinámica con parámetro de ruta (:id)
│   │   ├── ejercicio2/
│   │   │   └── FormularioFirestore.jsx  # Formulario controlado, simple-react-validator y Firestore
│   │   └── ejercicio3/
│   │       └── AuthStoragePanel.jsx     # Grilla Bootstrap, Firebase Auth y Firebase Storage
│   ├── App.js                           # Configuración de rutas SPA (react-router-dom)
│   └── index.js                         # Punto de entrada e importación global de Bootstrap CSS
├── package.json
└── README.md
```

---

## 3. Desarrollo Técnico por Ejercicio

### Ejercicio 1: Catálogo de Productos y Carrito de Compras
* **Componentes Padre-Hijo y Estado:** `ListaProductos` está implementado como **Componente de Clase (`extends React.Component`)**, inicializando `this.state` en su constructor y actualizando el carrito de compras de forma inmutable mediante `this.setState({})`.
* **Comunicación Bidireccional:** El componente padre envía los datos de cada producto al componente hijo `ProductoItem` a través de `props` inmutables y recibe las interacciones del usuario mediante la función *callback* `onAgregarAlCarrito`.
* **Renderizado de Listas y Ciclo de Vida:** Renderiza el catálogo dinámicamente usando `.map()` con su respectiva `key` única y ejecuta una petición HTTP con `axios` dentro de `componentDidMount()` para obtener información de proveedor desde una API REST externa.
* **Enrutamiento con Parámetros:** Incluye la ruta `/producto/:id` (`ProductoDetalle.jsx`) que captura el identificador dinámico mediante `props.match.params.id`.

### Ejercicio 2: Formulario Validado y Persistencia en Cloud Firestore
* **Validación de Formularios:** Integra `simple-react-validator` para validar en tiempo real reglas de obligatoriedad (`required`), caracteres alfabéticos (`alpha_space`), formato de correo electrónico (`email`) y longitud mínima (`min:10`) antes de permitir el envío.
* **Base de Datos en Tiempo Real:** Guarda los registros validados en **Cloud Firestore** (`db.collection('contactos_examen').add(...)`) y mantiene sincronizada la lista en pantalla en tiempo real mediante `.onSnapshot()` dentro de `useEffect`, agrupando los elementos con `React.Fragment`.

### Ejercicio 3: Bootstrap, Firebase Auth, Firebase Storage y Despliegue Android (APK)
* **Diseño Responsivo:** Implementa el sistema de grillas de 12 columnas de Bootstrap (`Row` y `Col md={6}`) para adaptar la interfaz tanto a navegadores de escritorio como a dispositivos móviles.
* **Firebase Authentication:** Gestiona el registro de usuarios (`createUserWithEmailAndPassword`), inicio de sesión (`signInWithEmailAndPassword`), observador de estado de sesión (`onAuthStateChanged`) y cierre de sesión (`signOut`).
* **Firebase Storage (Nota técnica de infraestructura):** Implementa el flujo oficial del SDK con `storage.ref().put()`, seguimiento de progreso en tiempo real (`state_changed` con `ProgressBar`) y generación de URL mediante `getDownloadURL()`. Debido a que desde febrero de 2026 Google Cloud exige vincular una tarjeta de pago (Plan Blaze) para aprovisionar *buckets* de Storage, se incorporó un mecanismo de respaldo controlado que registra los metadatos reales del archivo en **Cloud Firestore** (Plan Spark gratuito) y habilita su vista previa y descarga local sin interrumpir la experiencia de usuario.
* **Compilación, Firma Digital y Optimización Android:**
  1. Compilación de producción en React (`npm run build` con `"homepage": "./"`).
  2. Empaquetado híbrido con **Apache Cordova** (`cordova platform add android` y `cordova build android --release -- --packageType=apk`) utilizando **Java JDK 21** y **Gradle**.
  3. Generación de certificado digital propio mediante **`keytool`** (`examen-key.keystore`).
  4. Firma criptográfica del paquete mediante **`jarsigner`**.
  5. Alineación y optimización de memoria mediante **`zipalign`**, obteniendo el ejecutable final `apk/ExamenReact-firmado.apk`.

---

## 4. Instrucciones de Instalación y Ejecución Local

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Olealmendez/examen-componentes-react.git
   ```
2. Ingresar a la carpeta del proyecto e instalar las dependencias:
   ```bash
   cd examen-componentes-react
   npm install --legacy-peer-deps
   ```
3. Iniciar el servidor de desarrollo local:
   ```bash
   npm start
   ```
   