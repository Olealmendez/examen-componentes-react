import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function ProductoItem(props) {
  
  const { producto, onAgregarAlCarrito } = props;

  return (
    <Card className="h-100 shadow-sm">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Badge bg="info" text="dark">
            {producto.categoria}
          </Badge>
          <span className="fw-bold text-success fs-5">
            ${producto.precio.toLocaleString('es-CL')}
          </span>
        </div>

        <Card.Title>{producto.nombre}</Card.Title>
        <Card.Text className="text-muted flex-grow-1">
          {producto.descripcion}
        </Card.Text>
        {}
        <div className="d-grid gap-2 mt-3">
          <Button
            variant="primary"
            onClick={() => onAgregarAlCarrito(producto)}
          >
            Agregar al carrito
          </Button>

          <Button
            as={Link}
            to={`/producto/${producto.id}`}
            variant="outline-secondary"
            size="sm"
          >
            Ver detalle (ID: {producto.id})
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductoItem;