import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth-guard';
import { guestGuard } from '@core/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@features/product/pages/home/home').then((m) => m.Home),
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('@features/auth/pages/login/login').then((m) => m.Login),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('@features/auth/pages/register/register').then((m) => m.Register),
      },
    ],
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
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@features/dashboard/pages/dashboard-home/dashboard-home').then(
            (m) => m.DashboardHome,
          ),
      },
      {
        path: 'product/add',
        loadComponent: () =>
          import('@features/dashboard/pages/dashboard-product-add/dashboard-product-add').then(
            (m) => m.DashboardProductAdd,
          ),
      },
      {
        path: 'product/edit/:id',
        loadComponent: () =>
          import('@features/dashboard/pages/dashboard-product-edit/dashboard-product-edit').then(
            (m) => m.DashboardProductEdit,
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('@features/dashboard/pages/dashboard-categories/dashboard-categories').then(
            (m) => m.DashboardCategories,
          ),
      },
    ],
  },
];
