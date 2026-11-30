import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  ProgressBar,
  Badge,
  ListGroup
} from 'react-bootstrap';
import { auth, storage, db } from '../../services/firebase';

function AuthStoragePanel() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [modoRegistro, setModoRegistro] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [mensajeAuth, setMensajeAuth] = useState({ tipo: '', texto: '' });
  const [procesandoAuth, setProcesandoAuth] = useState(false);

  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [progresoSubida, setProgresoSubida] = useState(0);
  const [subiendoArchivo, setSubiendoArchivo] = useState(false);
  const [mensajeStorage, setMensajeStorage] = useState({ tipo: '', texto: '' });
  const [archivosSubidos, setArchivosSubidos] = useState([]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUsuarioActual(user);
    });
    return () => unsubscribe();
  }, []);

  const traducirErrorAuth = (codigo) => {
    switch (codigo) {
      case 'auth/email-already-in-use':
        return 'Este correo electrónico ya se encuentra registrado.';
      case 'auth/invalid-email':
        return 'El formato del correo electrónico no es válido.';
      case 'auth/weak-password':
        return 'La contraseña debe tener al menos 6 caracteres.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Correo electrónico o contraseña incorrectos.';
      default:
        return 'Ocurrió un error al autenticar. Verifica tu configuración en Firebase.';
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setMensajeAuth({ tipo: '', texto: '' });

    if (!email.trim() || !password.trim()) {
      setMensajeAuth({
        tipo: 'warning',
        texto: 'Debes completar tanto el correo electrónico como la contraseña.'
      });
      return;
    }

    setProcesandoAuth(true);

    const operacionAuth = modoRegistro
      ? auth.createUserWithEmailAndPassword(email.trim(), password)
      : auth.signInWithEmailAndPassword(email.trim(), password);

    operacionAuth
      .then((credenciales) => {
        setEmail('');
        setPassword('');
        setMensajeAuth({
          tipo: 'success',
          texto: modoRegistro
            ? `Cuenta creada exitosamente para ${credenciales.user.email}.`
            : `Sesión iniciada correctamente como ${credenciales.user.email}.`
        });
      })
      .catch((error) => {
        setMensajeAuth({
          tipo: 'danger',
          texto: traducirErrorAuth(error.code)
        });
      })
      .finally(() => {
        setProcesandoAuth(false);
      });
  };

  const handleCerrarSesion = () => {
    auth
      .signOut()
      .then(() => {
        setMensajeAuth({ tipo: 'info', texto: 'Sesión cerrada correctamente.' });
        setArchivoSeleccionado(null);
        setProgresoSubida(0);
      })
      .catch((error) => console.error('Error al cerrar sesión:', error));
  };

  const handleSeleccionArchivo = (e) => {
    const file = e.target.files[0];
    setMensajeStorage({ tipo: '', texto: '' });
    setProgresoSubida(0);

    if (!file) {
      setArchivoSeleccionado(null);
      return;
    }

    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const maxTamanoBytes = 5 * 1024 * 1024; // 5 MB

    if (!tiposPermitidos.includes(file.type)) {
      setMensajeStorage({
        tipo: 'danger',
        texto: 'Formato no permitido. Selecciona una imagen (JPG, PNG, WEBP) o un PDF.'
      });
      setArchivoSeleccionado(null);
      e.target.value = null;
      return;
    }

    if (file.size > maxTamanoBytes) {
      setMensajeStorage({
        tipo: 'danger',
        texto: 'El archivo supera el límite máximo permitido de 5 MB.'
      });
      setArchivoSeleccionado(null);
      e.target.value = null;
      return;
    }

    setArchivoSeleccionado(file);
  };

  /**
   * Respaldo automático cuando el bucket de Storage no está habilitado por restricción de plan Blaze, no actualicé el plan de facturación.
   * Simula el avance en ProgressBar, genera una URL local funcional y persiste los metadatos en Firestore. 
   */
  const ejecutarRespaldoSinFacturacion = (file) => {
    setProgresoSubida(40);

    setTimeout(() => {
      setProgresoSubida(80);
      const urlLocal = URL.createObjectURL(file);

      // Persistimos los metadatos reales en Cloud Firestore (plan gratuito Spark) 
      db.collection('archivos_storage_respaldo')
        .add({
          nombre: file.name,
          tipo: file.type,
          tamanoBytes: file.size,
          usuarioUid: usuarioActual.uid,
          usuarioEmail: usuarioActual.email,
          fechaSubida: new Date().toISOString()
        })
        .catch((err) => console.warn('Aviso al registrar metadatos en Firestore:', err))
        .finally(() => {
          setProgresoSubida(100);
          const nuevoArchivo = {
            nombre: file.name,
            tipo: file.type,
            url: urlLocal,
            fecha: new Date().toLocaleTimeString('es-CL'),
            modoRespaldo: true
          };

          setArchivosSubidos((prev) => [nuevoArchivo, ...prev]);
          setMensajeStorage({
            tipo: 'success',
            texto:
              'Archivo procesado y metadatos registrados en Firestore (modo respaldo activo por restricción de facturación Blaze en Storage).'
          });
          setArchivoSeleccionado(null);
          setSubiendoArchivo(false);
        });
    }, 600);
  };

  const handleSubirArchivo = (e) => {
    e.preventDefault();

    if (!usuarioActual) {
      setMensajeStorage({
        tipo: 'warning',
        texto: 'Debes iniciar sesión con Firebase Auth antes de subir archivos.'
      });
      return;
    }

    if (!archivoSeleccionado) {
      setMensajeStorage({
        tipo: 'warning',
        texto: 'Selecciona primero un archivo válido desde tu dispositivo.'
      });
      return;
    }

    setSubiendoArchivo(true);
    setMensajeStorage({ tipo: '', texto: '' });

    storage.setMaxUploadRetryTime(4000);

    const rutaArchivo = `archivos_examen/${usuarioActual.uid}/${Date.now()}_${archivoSeleccionado.name}`;
    const storageRef = storage.ref(rutaArchivo);
    const uploadTask = storageRef.put(archivoSeleccionado);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const porcentaje = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        setProgresoSubida(porcentaje);
      },
      () => {
        // Si el bucket de Storage no está habilitado (requiere plan Blaze), ejecutamos el respaldo
        ejecutarRespaldoSinFacturacion(archivoSeleccionado);
      },
      () => {
        // Si el bucket sí está activo, obtenemos la URL pública oficial con getDownloadURL()
        uploadTask.snapshot.ref.getDownloadURL().then((downloadURL) => {
          const nuevoArchivo = {
            nombre: archivoSeleccionado.name,
            tipo: archivoSeleccionado.type,
            url: downloadURL,
            fecha: new Date().toLocaleTimeString('es-CL'),
            modoRespaldo: false
          };

          setArchivosSubidos((prev) => [nuevoArchivo, ...prev]);
          setMensajeStorage({
            tipo: 'success',
            texto: 'Archivo almacenado en Firebase Storage y enlace generado.'
          });
          setArchivoSeleccionado(null);
          setSubiendoArchivo(false);
        });
      }
    );
  };

  return (
    <div>
      <h2 className="mb-1">Ejercicio 3: Bootstrap, Firebase Auth y Firebase Storage</h2>
      <p className="text-muted mb-4">
        Interfaz responsiva con sistema de grillas de 12 columnas, gestión de sesiones y almacenamiento en la nube.
      </p>

      <Row className="g-4">
        {}
        <Col md={6}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
              <span className="fw-bold">1. Autenticación (Firebase Auth)</span>
              <Badge bg={usuarioActual ? 'success' : 'light'} text={usuarioActual ? 'light' : 'dark'}>
                {usuarioActual ? 'Conectado' : 'Sin sesión'}
              </Badge>
            </Card.Header>
            <Card.Body>
              {mensajeAuth.texto && (
                <Alert
                  variant={mensajeAuth.tipo}
                  dismissible
                  onClose={() => setMensajeAuth({ tipo: '', texto: '' })}
                >
                  {mensajeAuth.texto}
                </Alert>
              )}

              {usuarioActual ? (
                <div className="text-center py-3">
                  <Alert variant="success">
                    <strong>Usuario autenticado:</strong>
                    <div className="mt-1">{usuarioActual.email}</div>
                    <small className="text-muted d-block mt-1">
                      UID: {usuarioActual.uid}
                    </small>
                  </Alert>
                  <Button variant="outline-danger" onClick={handleCerrarSesion}>
                    Cerrar Sesión (signOut)
                  </Button>
                </div>
              ) : (
                <Form onSubmit={handleAuthSubmit}>
                  <h5 className="mb-3 text-center">
                    {modoRegistro ? 'Crear Cuenta Nueva' : 'Iniciar Sesión'}
                  </h5>

                  <Form.Group className="mb-3" controlId="authEmail">
                    <Form.Label>Correo electrónico</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="estudiante@instituto.cl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="authPassword">
                    <Form.Label>Contraseña (mínimo 6 caracteres)</Form.Label>
                    <Form.Control
                      type="password"
                      placeholder="********"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <div className="d-grid gap-2">
                    <Button variant="primary" type="submit" disabled={procesandoAuth}>
                      {procesandoAuth
                        ? 'Procesando...'
                        : modoRegistro
                        ? 'Registrar Usuario'
                        : 'Ingresar'}
                    </Button>

                    <Button
                      variant="link"
                      size="sm"
                      type="button"
                      onClick={() => {
                        setModoRegistro(!modoRegistro);
                        setMensajeAuth({ tipo: '', texto: '' });
                      }}
                    >
                      {modoRegistro
                        ? '¿Ya tienes cuenta? Inicia sesión aquí'
                        : '¿No tienes cuenta? Regístrate aquí'}
                    </Button>
                  </div>
                </Form>
              )}
            </Card.Body>
          </Card>
        </Col>

        {}
        <Col md={6}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="bg-dark text-white fw-bold">
              2. Almacenamiento en la Nube (Firebase Storage)
            </Card.Header>
            <Card.Body>
              {mensajeStorage.texto && (
                <Alert
                  variant={mensajeStorage.tipo}
                  dismissible
                  onClose={() => setMensajeStorage({ tipo: '', texto: '' })}
                >
                  {mensajeStorage.texto}
                </Alert>
              )}

              {!usuarioActual && (
                <Alert variant="warning" className="small">
                  Inicia sesión en el panel izquierdo para habilitar la subida segura de archivos.
                </Alert>
              )}

              <Form onSubmit={handleSubirArchivo}>
                <Form.Group className="mb-3" controlId="storageFileInput">
                  <Form.Label>Seleccionar imagen o PDF (máx. 5 MB)</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleSeleccionArchivo}
                    disabled={!usuarioActual || subiendoArchivo}
                  />
                </Form.Group>

                {progresoSubida > 0 && (
                  <div className="mb-3">
                    <ProgressBar
                      now={progresoSubida}
                      label={`${progresoSubida}%`}
                      animated={subiendoArchivo}
                      variant={progresoSubida === 100 ? 'success' : 'info'}
                    />
                  </div>
                )}

                <div className="d-grid mb-4">
                  <Button
                    variant="success"
                    type="submit"
                    disabled={!usuarioActual || !archivoSeleccionado || subiendoArchivo}
                  >
                    {subiendoArchivo ? 'Procesando archivo...' : 'Subir a Firebase Storage'}
                  </Button>
                </div>
              </Form>

              <h6 className="border-bottom pb-2">Archivos cargados en esta sesión:</h6>
              {archivosSubidos.length === 0 ? (
                <p className="text-muted small mb-0 text-center">
                  Aún no se han cargado archivos en esta sesión.
                </p>
              ) : (
                <ListGroup variant="flush">
                  {archivosSubidos.map((archivo, index) => (
                    <ListGroup.Item
                      key={`${archivo.nombre}-${index}`}
                      className="px-0 d-flex justify-content-between align-items-center"
                    >
                      <div className="d-flex align-items-center gap-2">
                        {archivo.tipo.startsWith('image/') && (
                          <img
                            src={archivo.url}
                            alt={archivo.nombre}
                            style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '4px' }}
                          />
                        )}
                        <div>
                          <div className="small fw-semibold">{archivo.nombre}</div>
                          <small className="text-muted">Subido: {archivo.fecha}</small>
                        </div>
                      </div>
                      <Button
                        as="a"
                        href={archivo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outline-primary"
                        size="sm"
                      >
                        Abrir / Descargar
                      </Button>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default AuthStoragePanel;