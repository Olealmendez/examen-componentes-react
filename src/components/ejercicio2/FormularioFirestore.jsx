import React, { useState, useEffect, useRef } from 'react';
import SimpleReactValidator from 'simple-react-validator';
import { Row, Col, Card, Form, Button, Alert, ListGroup, Badge } from 'react-bootstrap';
import { db } from '../../services/firebase';


function FormularioFirestore() {

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [registros, setRegistros] = useState([]);

  const [estadoEnvio, setEstadoEnvio] = useState({ tipo: '', texto: '' });
  const [guardando, setGuardando] = useState(false);

  const [, forceUpdate] = useState(0);

  const validator = useRef(
    new SimpleReactValidator({
      messages: {
        required: 'Este campo es obligatorio.',
        email: 'Debe ingresar un correo electrónico válido.',
        min: 'El mensaje debe tener al menos :min caracteres.'
      }
    })
  );

  useEffect(() => {
    const unsubscribe = db
      .collection('contactos_examen')
      .orderBy('fechaCreacion', 'desc')
      .onSnapshot(
        (snapshot) => {
          const listaDocumentos = [];
          snapshot.forEach((doc) => {
            listaDocumentos.push({
              id: doc.id,
              ...doc.data()
            });
          });
          setRegistros(listaDocumentos);
        },
        (error) => {
          console.error('Error al escuchar cambios en Firestore:', error);
        }
      );

    return () => unsubscribe();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault(); 

    if (validator.current.allValid()) {
      setGuardando(true);
      setEstadoEnvio({ tipo: '', texto: '' });

      db.collection('contactos_examen')
        .add({
          nombre: nombre.trim(),
          correo: correo.trim(),
          mensaje: mensaje.trim(),
          fechaCreacion: new Date().toISOString()
        })
        .then(() => {
          setNombre('');
          setCorreo('');
          setMensaje('');
          validator.current.hideMessages();
          setEstadoEnvio({
            tipo: 'success',
            texto: 'Registro validado y guardado correctamente en Firestore Database.'
          });
        })
        .catch((error) => {
          console.error('Error al guardar en Firestore:', error);
          setEstadoEnvio({
            tipo: 'danger',
            texto: 'Error al conectar con Firestore. Verifica tus credenciales y reglas de seguridad.'
          });
        })
        .finally(() => {
          setGuardando(false);
        });
    } else {
      validator.current.showMessages();
      forceUpdate((prev) => prev + 1);
    }
  };

  const eliminarRegistro = (idDocumento) => {
    db.collection('contactos_examen')
      .doc(idDocumento)
      .delete()
      .catch((error) => {
        console.error('Error al eliminar documento:', error);
      });
  };

  return (
    <div>
      <h2 className="mb-1">Ejercicio 2: Formulario Validado y Firestore Database</h2>
      <p className="text-muted mb-4">
        Validación en tiempo real con <code>simple-react-validator</code> y persistencia sincronizada en Firebase.
      </p>

      <Row className="g-4">
        {}
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-dark text-white fw-bold">
              Nuevo Registro en la Nube
            </Card.Header>
            <Card.Body>
              {estadoEnvio.texto && (
                <Alert
                  variant={estadoEnvio.tipo}
                  dismissible
                  onClose={() => setEstadoEnvio({ tipo: '', texto: '' })}
                >
                  {estadoEnvio.texto}
                </Alert>
              )}

              <Form onSubmit={handleSubmit} noValidate>
                {}
                <Form.Group className="mb-3" controlId="formNombre">
                  <Form.Label>Nombre completo</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ej: Oscar Leal"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                  {}
                  <div className="text-danger small mt-1">
                    {validator.current.message('nombre', nombre, 'required|alpha_space')}
                  </div>
                </Form.Group>

                {}
                <Form.Group className="mb-3" controlId="formCorreo">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="usuario@ejemplo.com"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                  />
                  <div className="text-danger small mt-1">
                    {validator.current.message('correo', correo, 'required|email')}
                  </div>
                </Form.Group>

                {}
                <Form.Group className="mb-3" controlId="formMensaje">
                  <Form.Label>Consulta o comentario</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Escribe un mensaje de al menos 10 caracteres..."
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                  />
                  <div className="text-danger small mt-1">
                    {validator.current.message('mensaje', mensaje, 'required|min:10')}
                  </div>
                </Form.Group>

                <div className="d-grid">
                  <Button variant="success" type="submit" disabled={guardando}>
                    {guardando ? 'Guardando en Firestore...' : 'Validar y Guardar en Firestore'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        {}
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="d-flex justify-content-between align-items-center bg-light fw-bold">
              <span>Registros en Firestore (Tiempo Real)</span>
              <Badge bg="secondary">{registros.length}</Badge>
            </Card.Header>
            <Card.Body>
              {}
              {registros.length === 0 ? (
                <Alert variant="info" className="mb-0 text-center">
                  No hay registros almacenados en Firestore todavía. Completa el formulario para crear el primero.
                </Alert>
              ) : (
                <ListGroup variant="flush">
                  {registros.map((item) => (
                    <React.Fragment key={item.id}>
                      <ListGroup.Item className="d-flex justify-content-between align-items-start px-0">
                        <div className="me-2">
                          <div className="fw-bold">{item.nombre}</div>
                          <div className="small text-primary">{item.correo}</div>
                          <p className="mb-1 small text-muted">{item.mensaje}</p>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => eliminarRegistro(item.id)}
                        >
                          Eliminar
                        </Button>
                      </ListGroup.Item>
                    </React.Fragment>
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

export default FormularioFirestore;