import React from 'react';
import { HashRouter as Router, Switch, Route, Redirect } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import NavbarMenu from './components/NavbarMenu';
import ListaProductos from './components/ejercicio1/ListaProductos';
import ProductoDetalle from './components/ejercicio1/ProductoDetalle';
import FormularioFirestore from './components/ejercicio2/FormularioFirestore';
import AuthStoragePanel from './components/ejercicio3/AuthStoragePanel';

function App() {
  return (
    <Router>
      {}
      <NavbarMenu />
      {}
      <Container className="pb-5">
        <Switch>
          {}
          <Route exact path="/" component={ListaProductos} />
          {}
          <Route path="/producto/:id" component={ProductoDetalle} />
          {}
          <Route path="/ejercicio2" component={FormularioFirestore} />
          {}
          <Route path="/ejercicio3" component={AuthStoragePanel} />
          {}
          <Redirect to="/" />
        </Switch>
      </Container>
    </Router>
  );
}

export default App;