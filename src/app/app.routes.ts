import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';
import { guestGuard } from '@core/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@features/product/pages/home/home').then((m) => m.Home),
  },
  {
    path: 'auth/login',
    loadComponent: () => import('@features/auth/pages/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'auth/register',
    loadComponent: () => import('@features/auth/pages/register/register').then((m) => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: 'product/details/:productId',
    loadComponent: () =>
      import('@features/product/pages/product/product-details/product-details').then(
        (m) => m.ProductDetails,
      ),
  },
  {
    path: 'cart',
    loadComponent: () => import('@features/cart/pages/cart').then((m) => m.Cart),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-home/dashboard-home').then(
        (m) => m.DashboardHome,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/add',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-product-add/dashboard-product-add').then(
        (m) => m.DashboardProductAdd,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/edit/:id',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-product-edit/dashboard-product-edit').then(
        (m) => m.DashboardProductEdit,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/categories',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-categories/dashboard-categories').then(
        (m) => m.DashboardCategories,
      ),
    canActivate: [authGuard],
  },
];
