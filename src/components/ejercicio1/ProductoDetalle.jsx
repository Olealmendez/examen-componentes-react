import React from 'react';
import { Card, Button, Badge, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CATALOGO_PRODUCTOS } from './ListaProductos';

function ProductoDetalle(props) {
  
  const { id } = props.match.params;

  const producto = CATALOGO_PRODUCTOS.find(
    (item) => item.id === parseInt(id, 10)
  );

  if (!producto) {
    return (
      <Alert variant="warning">
        <Alert.Heading>Producto no encontrado</Alert.Heading>
        <p>No existe ningún producto registrado con el identificador #{id}.</p>
        <Button as={Link} to="/" variant="primary">
          Volver al catálogo
        </Button>
      </Alert>
    );
  }

  return (
    <Card className="shadow-sm mx-auto" style={{ maxWidth: '600px' }}>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <span>Ficha Técnica del Producto</span>
        <Badge bg="secondary">ID: {producto.id}</Badge>
      </Card.Header>
      <Card.Body>
        <Badge bg="info" text="dark" className="mb-2">
          {producto.categoria}
        </Badge>
        <Card.Title className="fs-3">{producto.nombre}</Card.Title>
        <Card.Text className="mt-3">{producto.descripcion}</Card.Text>
        <h4 className="text-success my-3">
          Precio: ${producto.precio.toLocaleString('es-CL')}
        </h4>

        <Button as={Link} to="/" variant="outline-primary">
          &larr; Volver al Ejercicio 1
        </Button>
      </Card.Body>
    </Card>
  );
}

export default ProductoDetalle;