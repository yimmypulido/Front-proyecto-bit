import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router, Routes } from '@angular/router';
import { map } from 'rxjs';
import { UserService } from './services/user-service';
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

const restoreSession: CanActivateFn = () =>
  inject(UserService).refreshSession().pipe(map(() => true));

const adminOnly: CanActivateChildFn = () => {
  const router = inject(Router);
  return inject(UserService).refreshSession().pipe(
    map((role) => role === 'admin' || router.parseUrl(role ? '/manjares' : '/login'))
  );
};

const signedOutOnly: CanActivateFn = () => {
  const role = inject(UserService).role();
  return !role || inject(Router).parseUrl(role === 'admin' ? '/dashboard' : '/manjares');
};

const publicRoutes: Routes = [
  { path: '', component: Home, title: 'Pasteles de la Abuela | Empanadas, pasteles y domicilios en Suba' },
  { path: 'manjares', component: Products, title: 'Manjares | Pasteles de la Abuela' },
  { path: 'domicilios', component: Delivery, title: 'Domicilios | Pasteles de la Abuela' },
  { path: 'contact', component: Contact, title: 'Contacto | Pasteles de la Abuela' },
  { path: 'cart', component: Cart, title: 'Carrito | Pasteles de la Abuela' },
  { path: 'register', component: Register, title: 'Crear cuenta | Pasteles de la Abuela' },
  { path: 'login', component: Login, canActivate: [signedOutOnly], title: 'Ingresar | Pasteles de la Abuela' },
];

const adminRoutes: Routes = [
  { path: 'dashboard', component: Dashboard, title: 'Panel | Pasteles de la Abuela' },
  { path: 'createProducts', component: CreateProduct, title: 'Crear producto | Pasteles de la Abuela' },
  { path: 'allUsers', component: AllUsers, title: 'Usuarios | Pasteles de la Abuela' },
];

export const routes: Routes = [
  { path: '', canActivate: [restoreSession], children: publicRoutes },
  { path: '', canActivateChild: [adminOnly], children: adminRoutes },
  { path: '**', redirectTo: '' },
];
