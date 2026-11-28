import { Routes } from '@angular/router';
import { Home } from './pages/public/home/home';
import { Products } from './pages/public/products/products';
import { Delivery } from './pages/public/delivery/delivery';
import { Contact } from './pages/public/contact/contact';
import { Cart } from './pages/public/cart/cart';
import { Register } from './pages/public/register/register';
import { Login } from './pages/public/login/login';
import { CreateProduct } from './pages/private/create-product/create-product';
import { AllUsers } from './pages/private/all-users/all-users';
import { Dashboard } from './pages/private/dashboard/dashboard';

export const routes: Routes = [
  // ---- Públicas ----
  { path: '', component: Home, title: 'Pasteles de la Abuela | Empanadas, pasteles y domicilios en Suba' },
  { path: 'manjares', component: Products, title: 'Manjares | Pasteles de la Abuela' },
  { path: 'domicilios', component: Delivery, title: 'Domicilios | Pasteles de la Abuela' },
  { path: 'contact', component: Contact, title: 'Contacto | Pasteles de la Abuela' },
  { path: 'cart', component: Cart, title: 'Carrito | Pasteles de la Abuela' },
  { path: 'register', component: Register, title: 'Crear cuenta | Pasteles de la Abuela' },
  { path: 'login', component: Login, title: 'Ingresar | Pasteles de la Abuela' },

  // ---- Privadas (panel) ----
  { path: 'dashboard', component: Dashboard, title: 'Panel | Pasteles de la Abuela' },
  { path: 'createProducts', component: CreateProduct, title: 'Crear producto | Pasteles de la Abuela' },
  { path: 'allUsers', component: AllUsers, title: 'Usuarios | Pasteles de la Abuela' },

  { path: '**', redirectTo: '' },
];
