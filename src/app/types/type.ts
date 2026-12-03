export type ProductCategory = 'fruits' | 'legumes' | 'epices' | (string & {});

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export type NavLinkVariant = 'nav' | 'outline' | 'primary';

export type ActiveRouteType = '' | 'panier' | 'connexion' | 'admin';

export type SortOption = 'default' | 'price-asc' | 'price-desc';

export type UserRole = 'client' | 'admin';

export type HeaderVariant = 'default' | 'auth' | 'admin' | 'client';

export type FooterVariant = 'default' | 'auth';

export type AuthSwitchVariant = 'to-register' | 'to-login';

export type AuthConfirmationVariant = 'login' | 'register';

export type ProductStatVariant = 'default' | 'warning';

export type AdminTab = 'products' | 'categories';

export type ProductFormMode = 'create' | 'edit';
