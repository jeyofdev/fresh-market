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

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'auth/login',
    component: Login,
  },
  {
    path: 'auth/register',
    component: Register,
  },
  {
    path: 'product/details/:productId',
    component: ProductDetails,
  },
  {
    path: 'dashboard',
    component: DashboardHome,
  },
  {
    path: 'dashboard/product/add',
    component: DashboardProductAdd,
  },
  {
    path: 'dashboard/product/edit/:id',
    component: DashboardProductEdit,
  },
  {
    path: 'dashboard/categories',
    component: DashboardCategories,
  },
  {
    path: 'dashboard/categories/edit/:id',
    component: DashboardCategoryEdit,
  },
];
