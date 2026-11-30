import React from 'react';
import axios from 'axios';
import { Row, Col, Card, Button, ListGroup, Badge, Alert } from 'react-bootstrap';
import ProductoItem from './ProductoItem';

export const CATALOGO_PRODUCTOS = [
  {
    id: 1,
    nombre: 'Notebook Desarrollo Pro 14"',
    categoria: 'Computación',
    precio: 750000,
    descripcion: 'Procesador Ryzen 7, 16GB RAM DDR5, SSD NVMe 512GB.'
  },
  {
    id: 2,
    nombre: 'Monitor IPS 27" 144Hz',
    categoria: 'Periféricos',
    precio: 220000,
    descripcion: 'Panel antirreflejo Full HD ideal para programación y diseño.'
  },
  {
    id: 3,
    nombre: 'Teclado Mecánico Compacto',
    categoria: 'Accesorios',
    precio: 65000,
    descripcion: 'Switches táctiles silenciosos con retroiluminación blanca.'
  },
  {
    id: 4,
    nombre: 'Audífonos Noise Cancelling',
    categoria: 'Audio',
    precio: 95000,
    descripcion: 'Cancelación activa de ruido y micrófono integrado para reuniones.'
  }
];

class ListaProductos extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      productos: CATALOGO_PRODUCTOS,
      carrito: [],
      distribuidorApi: 'Cargando distribuidor oficial...'
    };
  }

  componentDidMount() {
    axios
      .get('https://jsonplaceholder.typicode.com/users/1')
      .then((response) => {
        this.setState({
          distribuidorApi: `${response.data.company.name} (Contacto: ${response.data.email})`
        });
      })
      .catch(() => {
        this.setState({
          distribuidorApi: 'Distribuidor Oficial Tienda React'
        });
      });
  }

  agregarAlCarrito = (productoSeleccionado) => {
    const existeEnCarrito = this.state.carrito.find(
      (item) => item.id === productoSeleccionado.id
    );

    if (existeEnCarrito) {
      
      const carritoActualizado = this.state.carrito.map((item) =>
        item.id === productoSeleccionado.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      );
      this.setState({ carrito: carritoActualizado });
    } else {
      
      const nuevoItem = { ...productoSeleccionado, cantidad: 1 };
      this.setState({
        carrito: [...this.state.carrito, nuevoItem]
      });
    }
  };

  eliminarDelCarrito = (idProducto) => {
    const carritoFiltrado = this.state.carrito.filter(
      (item) => item.id !== idProducto
    );
    this.setState({ carrito: carritoFiltrado });
  };

  vaciarCarrito = () => {
    this.setState({ carrito: [] });
  };

  render() {
    const { productos, carrito, distribuidorApi } = this.state;

    const totalPagar = carrito.reduce(
      (acumulado, item) => acumulado + item.precio * item.cantidad,
      0
    );
    const totalUnidades = carrito.reduce(
      (acumulado, item) => acumulado + item.cantidad,
      0
    );

    return (
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
          <div>
            <h2 className="mb-1">Ejercicio 1: Catálogo de Productos y Carrito</h2>
            <small className="text-muted">
              Proveedor verificado vía Axios: <strong>{distribuidorApi}</strong>
            </small>
          </div>
          <Badge bg="primary" pill className="fs-6 px-3 py-2 mt-2 mt-md-0">
            Carrito: {totalUnidades} {totalUnidades === 1 ? 'unidad' : 'unidades'}
          </Badge>
        </div>

        <Row className="g-4">
          {}
          <Col lg={8}>
            <Row xs={1} md={2} className="g-3">
              {productos.map((producto) => (
                <Col key={producto.id}>
                  {}
                  <ProductoItem
                    producto={producto}
                    onAgregarAlCarrito={this.agregarAlCarrito}
                  />
                </Col>
              ))}
            </Row>
          </Col>

          {}
          <Col lg={4}>
            <Card className="shadow-sm border-primary">
              <Card.Header className="bg-primary text-white fw-bold">
                Resumen del Carrito
              </Card.Header>
              <Card.Body>
                {}
                {carrito.length === 0 ? (
                  <Alert variant="secondary" className="mb-0 text-center">
                    El carrito está vacío. Selecciona un producto para comenzar.
                  </Alert>
                ) : (
                  <>
                    <ListGroup variant="flush" className="mb-3">
                      {carrito.map((item) => (
                        <ListGroup.Item
                          key={item.id}
                          className="d-flex justify-content-between align-items-center px-0"
                        >
                          <div>
                            <div className="fw-semibold">{item.nombre}</div>
                            <small className="text-muted">
                              {item.cantidad} x ${item.precio.toLocaleString('es-CL')}
                            </small>
                          </div>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => this.eliminarDelCarrito(item.id)}
                          >
                            Quitar
                          </Button>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>

                    <div className="d-flex justify-content-between align-items-center border-top pt-3 mb-3">
                      <span className="fw-bold">Total:</span>
                      <span className="fs-5 fw-bold text-success">
                        ${totalPagar.toLocaleString('es-CL')}
                      </span>
                    </div>

                    <div className="d-grid">
                      <Button variant="outline-danger" size="sm" onClick={this.vaciarCarrito}>
                        Vaciar carrito
                      </Button>
                    </div>
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  }
}

export default ListaProductos;