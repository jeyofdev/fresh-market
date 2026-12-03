import { Routes } from '@angular/router';
import { authGuard } from '@app/guards/auth-guard';
import { guestGuard } from '@app/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@app/pages/home/home').then((m) => m.Home),
  },
  {
    path: 'auth/login',
    loadComponent: () => import('@app/pages/auth/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'auth/register',
    loadComponent: () => import('@app/pages/auth/register/register').then((m) => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: 'product/details/:productId',
    loadComponent: () =>
      import('@app/pages/product/product-details/product-details').then((m) => m.ProductDetails),
  },
  {
    path: 'cart',
    loadComponent: () => import('@app/pages/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('@app/pages/dashboard/dashboard-home/dashboard-home').then((m) => m.DashboardHome),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/add',
    loadComponent: () =>
      import('@app/pages/dashboard/dashboard-product-add/dashboard-product-add').then(
        (m) => m.DashboardProductAdd,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/edit/:id',
    loadComponent: () =>
      import('@app/pages/dashboard/dashboard-product-edit/dashboard-product-edit').then(
        (m) => m.DashboardProductEdit,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/categories',
    loadComponent: () =>
      import('@app/pages/dashboard/dashboard-categories/dashboard-categories').then(
        (m) => m.DashboardCategories,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/categories/edit/:id',
    loadComponent: () =>
      import('@app/pages/dashboard/dashboard-category-edit/dashboard-category-edit').then(
        (m) => m.DashboardCategoryEdit,
      ),
    canActivate: [authGuard],
  },
];
