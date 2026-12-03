import { Cart } from '@app/pages/cart/cart';
import { DashboardCategories } from '@app/pages/dashboard/dashboard-categories/dashboard-categories';
import { DashboardCategoryEdit } from '@app/pages/dashboard/dashboard-category-edit/dashboard-category-edit';
import { DashboardHome } from '@app/pages/dashboard/dashboard-home/dashboard-home';
import { DashboardProductAdd } from '@app/pages/dashboard/dashboard-product-add/dashboard-product-add';
import { DashboardProductEdit } from '@app/pages/dashboard/dashboard-product-edit/dashboard-product-edit';
import { Home } from '@app/pages/home/home';
import { Login } from '@app/pages/auth/login/login';
import { ProductDetails } from '@app/pages/product/product-details/product-details';
import { Register } from '@app/pages/auth/register/register';
import { Routes } from '@angular/router';
import { authGuard } from '@app/guards/auth-guard';
import { guestGuard } from '@app/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'auth/login',
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: 'auth/register',
    component: Register,
    canActivate: [guestGuard],
  },
  {
    path: 'product/details/:productId',
    component: ProductDetails,
  },
  {
    path: 'cart',
    component: Cart,
  },
  {
    path: 'dashboard',
    component: DashboardHome,
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/add',
    component: DashboardProductAdd,
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/product/edit/:id',
    component: DashboardProductEdit,
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/categories',
    component: DashboardCategories,
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/categories/edit/:id',
    component: DashboardCategoryEdit,
    canActivate: [authGuard],
  },
];
