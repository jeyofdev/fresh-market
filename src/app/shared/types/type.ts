export type ProductCategory = 'fruits' | 'legumes' | 'epices' | (string & {});

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export type NavLinkVariant = 'nav' | 'outline' | 'primary';

export type ActiveRouteType = '' | 'cart' | 'connexion' | 'admin';

export type SortOption = 'default' | 'price-asc' | 'price-desc';

export type UserRole = 'client' | 'admin';

export type HeaderVariant = 'default' | 'auth' | 'admin' | 'client';

export type FooterVariant = 'default' | 'auth';

export type AuthSwitchVariant = 'to-register' | 'to-login';

export type AuthConfirmationVariant = 'login' | 'register';

export type ProductStatVariant = 'default' | 'warning';

export type AdminTab = 'products' | 'categories';

export type ProductFormMode = 'create' | 'edit';

export type TextFieldType = 'text' | 'url' | 'email' | 'number' | 'password' | 'search' | 'date';

export type FormSubmitButtonVariant = 'default' | 'with-icon';

export type FieldErrorMessages = Record<string, string>;

export type ProductFormField =
  | 'reference'
  | 'name'
  | 'category'
  | 'price'
  | 'unit'
  | 'stock'
  | 'image'
  | 'shortDescription'
  | 'description'
  | 'origin'
  | 'conservation'
  | 'packaging'
  | 'tags'
  | 'createdAt';

export type CategoryFormField = 'title' | 'imageSrc' | 'imageAlt' | 'stitchSrc';

export type TableHeadAlign = 'left' | 'center' | 'right';

export type TableCellVariant = 'primary' | 'secondary' | 'numeric' | 'badge' | 'actions';

export type ConfirmModalVariant = 'default' | 'danger';

export type ActionButtonVariant =
  'default' | 'pagination' | 'cta' | 'cart-add' | 'cart-remove' | 'cancel' | 'delete';

export type IconPosition = 'left' | 'right';

export type ButtonSpacing = 'default' | 'large';

export type ButtonColor = 'default' | 'primary' | 'danger' | 'success' | 'warning';

export type CartStatus = 'ACTIVE' | 'ORDERED';

export type RelatedProductBadgeVariant = 'success' | 'warning' | 'error';

export type OrderPaymentPayloadStatus = 'SUCCEEDED_TEST';

export type OrderPaymentPayloadProvider = 'stripe-simulated';
