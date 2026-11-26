import React from 'react';
import { BrowserRouter, Switch, Route, Redirect } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store';
import Register from './component/register/register.jsx';
import Login from './component/login/login.jsx';
import AdminDashboard from './component/Admin/AdminDashboard.jsx';
import Home from './component/Dashboard/home/home.jsx';
import Cart from './component/Dashboard/cart/cart.jsx';
import Profile from './component/Dashboard/profile/profile.jsx';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Switch>
          <Route exact path="/">
            <Redirect to="/login" />
          </Route>
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/home" component={Home} />
          <Route path="/cart" component={Cart} />
          <Route path="/profile" component={Profile} />
        </Switch>
      </BrowserRouter>
    </Provider>
  );
}

export default App;