import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';

function NavbarMenu() {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm">
      <Container>
        {}
        <Navbar.Brand as={NavLink} exact to="/">
          Examen React
        </Navbar.Brand>
        {}
        <Navbar.Toggle aria-controls="menu-principal-examen" />

        <Navbar.Collapse id="menu-principal-examen">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} exact to="/">
              Ejercicio 1: Tienda y Carrito
            </Nav.Link>
            <Nav.Link as={NavLink} to="/ejercicio2">
              Ejercicio 2: Formulario Firestore
            </Nav.Link>
            <Nav.Link as={NavLink} to="/ejercicio3">
              Ejercicio 3: Auth y Storage
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarMenu;