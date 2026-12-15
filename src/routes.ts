import { lazy } from 'react';
import { ROLES } from 'auth/roles';
import { PERMISSIONS } from 'auth/permissions';
import { LayoutRouteProps } from './layout/LayoutRoute';

export const ROUTE_PATHS = Object.freeze({
  CATCH_ALL: '**',
  ROOT: '/',
  VIEW_ORDER: '/view-order',
  DASHBOARD: '/dashboard',
  OPENAI_DASHBOARD: '/openai-dashboard',
  SCHEDULED_JOB_MONITORING: '/scheduled-job-monitoring',
  CUSTOMER_FEEDBACK: '/customer-feedback/:token',
  CUSTOMER_FEEDBACK_MANAGEMENT: '/customer-feedback-management',
  SALES_DASHBOARD: '/sales-dashboard',
  LOGIN: '/login',
  LINE_REGISTER: '/line-register',
  LOGIN_SUCCESS: '/login-success',
  LINE_REGISTER_SUCCESS: '/line-register-success',
  LOGIN_FAILURE: '/login-failure',
  LOGOUT: '/logout',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
  RESET_PASSWORD: '/reset-password',
  CHANGE_PASSWORD: '/change-password',
  MAGIC_LINK: '/magic-link',
  APPROVAL_REJECT: '/approval-reject',
  INVOICE_AWAITING_VALIDATION: '/invoice-awaiting-validation',
  PENDING_INVOICE_PAYMENTS: '/pending-invoice-payments',
  SUPPLIER_MANAGEMENT: '/supplier-management',
  SUPPLIER_SHIPPING_MANAGEMENT: '/supplier-shipping-management',
  SUPPLIER_DETAIL: '/supplier/:id',
  SUPPLIER_NEW: '/supplier-create',
  STAFF_MANAGEMENT: '/staff-management',
  EMPLOYEE_MANAGEMENT: '/employee-management',
  EMPLOYEE_NEW: '/employee-create',
  EMPLOYEE_DETAIL: '/employee/:id',
  STAFF_NEW: '/staff-create',
  STAFF_DETAIL: '/staff/:id',
  CUSTOMER_MANAGEMENT: '/customer-management',
  CUSTOMER_DASHBOARD: '/customer-dashboard',
  PRODUCT_FAMILY_MANAGEMENT: '/product-family-management',
  COMPONENT_DICTIONARY_MANAGEMENT: '/component-dictionary',
  SYSTEM_CONFIG_MANAGEMENT: '/system-config-management',
  TRANSPORT_CONFIGURATION_MANAGEMENT: '/transport-configuration-management',
  RELEASE_NOTE: '/release-note',
  RFQ_MANAGEMENT: '/rfq-management',
  TODO_MANAGEMENT: '/to-do-management',
  PRICE_INQUIRY: '/price-inquiry/:id',
  PRICE_INQUIRY_MANAGEMENT: '/price-inquiry-management',
  AWAITING_APPROVE_MANAGEMENT: '/awaiting-approve-management',
  PENDING_SUPPLIER_PAYMENTS: '/pending-supplier-payments',
  PENDING_PURCHASE_ORDER_PAYMENTS: '/pending-purchase-order-payments',
  FINAL_PRICE_INQUIRY_MANAGEMENT: '/final-price-inquiry-management',
  RFQ_CREATE: '/rfq-create',
  RFQ_DETAIL: '/rfq/:id',
  CUSTOMER_NEW: '/customer-create',
  CUSTOMER_DETAIL: '/customer/:id',
  AWAITING_SALE_ORDER_MANAGEMENT: '/awaiting-sales-order-management',
  SALE_ORDER_MANAGEMENT: '/sales-order-management',
  SALE_ORDER_CREATE: '/sales-order-create',
  SALE_ORDER_CREATE_FROM_RFQ: '/create-sales-order-rfq/:rfqId',
  SALE_ORDER_DETAIL: '/sales-order/:id',
  SALE_ORDER_DOCUMENT: '/sales-order/:id/document',
  INVOICE_MANAGEMENT: '/invoice-management',
  INVOICE_CREATE_FROM_SALES_ORDER: '/invoice-create/:salesOrderId',
  INVOICE_DETAIL: '/invoice/:id',
  BILLING_MANAGEMENT: '/billing-management',
  BILLING_CREATE: '/billing-create',
  BILLING_DETAIL: '/billing-detail/:id',
  INVOICE_DOCUMENT: '/invoice/:id/document',
  PURCHASE_ORDER_MANAGEMENT: '/purchase-order-management',
  CONTAINER_MANAGEMENT: '/container-management',
  PURCHASE_ORDER_DELIVERY_MANAGEMENT: '/purchase-order-delivery-management',
  CONTAINER_CREATE: '/container-create',
  CONTAINER_DETAIL: '/container-management/:id',
  PURCHASE_ORDER_PRODUCTION_CALENDAR: '/purchase-order-production-calendar',
  MY_PURCHASE_ORDER_MANAGEMENT: '/my-purchase-order-management',
  PURCHASE_ORDER_CREATE_FROM_SALES_ORDER: '/purchase-order-create/:salesOrderId',
  PURCHASE_ORDER_CREATE_FROM_SALES_ORDER_V2: '/purchase-order-create-v2/:salesOrderId',
  PURCHASE_ORDER_DETAIL: '/purchase-order/:id',
  PURCHASE_ORDER_GOOD_RECEIPT_PENDING_LIST: '/purchase-order-good-receipt-pending-list',
  PURCHASE_ORDER_CARTON_LABEL_SCAN: '/purchase-order-receive/scan',
  PURCHASE_ORDER_DOCUMENT: '/purchase-order/:id/document',
  PURCHASE_ORDER_PROOF_DETAIL: '/purchase-order-proof/:id',
  RECEIPT_MANAGEMENT: '/receipt-management',
  RECEIPT_CREATE_FROM_INVOICE_PAYMENT: '/receipt-create/:invoiceId/:paymentId',
  RECEIPT_DETAIL: '/receipt/:id',
  RECEIPT_DOCUMENT: '/receipt/:id/document',
  USER_MANAGEMENT: '/user-management',
  USER_PERMISSION_MANAGEMENT: '/user-permission-management',
  MANUAL: '/manual',
  QUOTATION_CREATE: '/quotation-create',
  QUOTATION_CREATE_FROM_RFQ: '/create-quotation-rfq/:rfqId',
  QUOTATION_MANAGEMENT: '/quotation-management',
  QUOTATION_DETAIL: '/quotation-detail/:id',
  QUOTATION_DOCUMENT: '/quotation-detail/:id/document',
  GOOD_RECEIPT_CREATE: '/good-receipt-create',
  GOOD_RECEIPT_LIST: '/good-receipt-list',
  GOOD_RECEIPT_DETAIL: '/good-receipt/:receiptNo',
  QC_WAITING_LIST: '/qc-waiting-list',
  QC_INSPECTION_LIST: '/qc-inspection-list',
  QC_INSPECTION_DETAIL: '/qc-inspection/:id'
});

export const routes: Readonly<LayoutRouteProps[]> = Object.freeze([
  {
    path: ROUTE_PATHS.LOGIN,
    isPublic: true,
    component: lazy(() => import('./pages/Login' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.LINE_REGISTER,
    isPublic: true,
    component: lazy(() => import('./pages/LineRegister' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.LOGIN_SUCCESS,
    isPublic: true,
    component: lazy(() => import('./pages/LoginSuccess' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.LINE_REGISTER_SUCCESS,
    isPublic: true,
    component: lazy(() => import('./pages/LineRegisterSuccess' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.LOGIN_FAILURE,
    isPublic: true,
    component: lazy(() => import('./pages/LoginFailure' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.LOGOUT,
    isPublic: true,
    component: lazy(() => import('./pages/Logout' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.RESET_PASSWORD,
    isPublic: true,
    component: lazy(() => import('./pages/ResetPassword' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.CHANGE_PASSWORD,
    isPublic: true,
    component: lazy(() => import('./pages/ChangePassword' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.DASHBOARD,
    component: lazy(() => import('./pages/Dashboard' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.OPENAI_DASHBOARD,
    component: lazy(() => import('./pages/OpenAiDashboard' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.SCHEDULED_JOB_MONITORING,
    component: lazy(() => import('./pages/ScheduledJobMonitoring' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.CUSTOMER_FEEDBACK,
    isPublic: true,
    component: lazy(() => import('./pages/CustomerFeedback' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.CUSTOMER_FEEDBACK_MANAGEMENT,
    component: lazy(() => import('./pages/CustomerFeedbackManagement' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.SALES_DASHBOARD,
    component: lazy(() => import('./pages/SalesDashboard' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SALES_DASHBOARD]
  },
  {
    path: ROUTE_PATHS.FORBIDDEN,
    isPublic: true,
    component: lazy(() => import('./pages/Error/Forbidden' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.NOT_FOUND,
    isPublic: true,
    component: lazy(() => import('./pages/Error/NotFound' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.MAGIC_LINK,
    isPublic: true,
    component: lazy(() => import('./pages/MagicLink' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.APPROVAL_REJECT,
    isPublic: true,
    component: lazy(() => import('./pages/ApprovalReject' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.INVOICE_AWAITING_VALIDATION,
    isPublic: true,
    component: lazy(() => import('./pages/InvoiceAwaitingValidation' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.SUPPLIER_MANAGEMENT,
    component: lazy(() => import('./pages/SupplierManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SUPPLIER_VIEW]
  },
  {
    path: ROUTE_PATHS.SUPPLIER_SHIPPING_MANAGEMENT,
    component: lazy(
      () => import('./pages/SupplierShippingManagement' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.SUPPLIER_VIEW]
  },
  {
    path: ROUTE_PATHS.SUPPLIER_NEW,
    component: lazy(() => import('./pages/SupplierManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SUPPLIER_VIEW]
  },
  {
    path: ROUTE_PATHS.SUPPLIER_DETAIL,
    component: lazy(
      () => import('./pages/SupplierManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.SUPPLIER_VIEW]
  },
  {
    path: ROUTE_PATHS.STAFF_MANAGEMENT,
    component: lazy(() => import('./pages/StaffManagement' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.EMPLOYEE_MANAGEMENT,
    component: lazy(() => import('./pages/EmployeeManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.EMPLOYEE_VIEW]
  },
  {
    path: ROUTE_PATHS.EMPLOYEE_NEW,
    component: lazy(() => import('./pages/EmployeeManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.EMPLOYEE_VIEW]
  },
  {
    path: ROUTE_PATHS.EMPLOYEE_DETAIL,
    component: lazy(
      () => import('./pages/EmployeeManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.EMPLOYEE_VIEW]
  },
  {
    path: ROUTE_PATHS.STAFF_NEW,
    component: lazy(() => import('./pages/StaffManagement/New' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.STAFF_DETAIL,
    component: lazy(() => import('./pages/StaffManagement/Detail' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.CUSTOMER_MANAGEMENT,
    component: lazy(() => import('./pages/CustomerManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.CUSTOMER_VIEW]
  },
  {
    path: ROUTE_PATHS.CUSTOMER_DASHBOARD,
    component: lazy(() => import('./pages/CustomerDashboard' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.CUSTOMER_VIEW]
  },
  {
    path: ROUTE_PATHS.PRODUCT_FAMILY_MANAGEMENT,
    component: lazy(() => import('./pages/ProductFamilyManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PRODUCT_FAMILY_VIEW]
  },
  {
    path: ROUTE_PATHS.COMPONENT_DICTIONARY_MANAGEMENT,
    component: lazy(() => import('./pages/ComponentDictionaryManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.COMPONENT_DICTIONARY_VIEW]
  },
  {
    path: ROUTE_PATHS.TRANSPORT_CONFIGURATION_MANAGEMENT,
    component: lazy(() => import('./pages/TransportConfigurationManagement')),
    requiredPermissions: [PERMISSIONS.TRANSPORT_CONFIG_VIEW]
  },
  {
    path: ROUTE_PATHS.SYSTEM_CONFIG_MANAGEMENT,
    component: lazy(() => import('./pages/SystemConfigManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SYSTEM_CONFIG_VIEW]
  },
  {
    path: ROUTE_PATHS.RELEASE_NOTE,
    component: lazy(() => import('./pages/ReleaseNote' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SYSTEM_CONFIG_VIEW]
  },
  {
    path: ROUTE_PATHS.RFQ_MANAGEMENT,
    component: lazy(() => import('./pages/RFQManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.RFQ_VIEW]
  },
  {
    path: ROUTE_PATHS.TODO_MANAGEMENT,
    component: lazy(() => import('./pages/UserTodoManagement' /* webpackChunkName: "app" */))
  },
  {
    path: ROUTE_PATHS.PRICE_INQUIRY_MANAGEMENT,
    component: lazy(() => import('./pages/PriceInquiryManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PRICE_INQUIRY_VIEW]
  },
  {
    path: ROUTE_PATHS.FINAL_PRICE_INQUIRY_MANAGEMENT,
    component: lazy(
      () => import('./pages/FinalPriceInquiryManagement' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.FINAL_PRICE_INQUIRY_VIEW]
  },
  {
    path: ROUTE_PATHS.AWAITING_APPROVE_MANAGEMENT,
    component: lazy(() => import('./pages/UrgentApprovalManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.AWAITING_APPROVE_VIEW]
  },
  {
    path: ROUTE_PATHS.PENDING_SUPPLIER_PAYMENTS,
    component: lazy(() => import('./pages/PendingSupplierPayments' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW]
  },
  {
    path: ROUTE_PATHS.PENDING_INVOICE_PAYMENTS,
    component: lazy(() => import('./pages/PendingInvoicePayments' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.AWAITING_INVOICE_PAYMENT_VIEW]
  },
  {
    path: ROUTE_PATHS.PENDING_PURCHASE_ORDER_PAYMENTS,
    component: lazy(() => import('./pages/PendingPurchaseOrderPayments' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW]
  },
  {
    path: ROUTE_PATHS.PRICE_INQUIRY,
    component: lazy(
      () => import('./pages/PriceInquiryManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PRICE_INQUIRY_VIEW]
  },
  {
    path: ROUTE_PATHS.RFQ_CREATE,
    component: lazy(() => import('./pages/RFQManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.RFQ_CREATE]
  },
  {
    path: ROUTE_PATHS.RFQ_DETAIL,
    component: lazy(() => import('./pages/RFQManagement/Detail' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.RFQ_VIEW]
  },

  {
    path: ROUTE_PATHS.CUSTOMER_NEW,
    component: lazy(() => import('./pages/CustomerManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.CUSTOMER_CREATE]
  },
  {
    path: ROUTE_PATHS.CUSTOMER_DETAIL,
    component: lazy(
      () => import('./pages/CustomerManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.CUSTOMER_VIEW]
  },
  {
    path: ROUTE_PATHS.QUOTATION_CREATE,
    component: lazy(() => import('./pages/QuotationManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.QUOTATION_CREATE]
  },
  {
    path: ROUTE_PATHS.QUOTATION_CREATE_FROM_RFQ,
    component: lazy(() => import('./pages/QuotationManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.QUOTATION_CREATE]
  },
  {
    path: ROUTE_PATHS.SALE_ORDER_CREATE_FROM_RFQ,
    component: lazy(() => import('./pages/SalesOrderRFQ' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SALES_ORDER_DRAFT]
  },
  {
    path: ROUTE_PATHS.SALE_ORDER_MANAGEMENT,
    component: lazy(() => import('./pages/SalesOrderManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SALES_ORDER_VIEW]
  },
  {
    path: ROUTE_PATHS.AWAITING_SALE_ORDER_MANAGEMENT,
    component: lazy(() => import('./pages/AwaitingSOManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.SALES_ORDER_VIEW]
  },
  {
    path: ROUTE_PATHS.SALE_ORDER_DETAIL,
    component: lazy(
      () => import('./pages/SalesOrderManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.SALES_ORDER_VIEW]
  },
  {
    path: ROUTE_PATHS.INVOICE_MANAGEMENT,
    component: lazy(() => import('./pages/InvoiceManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_VIEW]
  },
  {
    path: ROUTE_PATHS.INVOICE_CREATE_FROM_SALES_ORDER,
    component: lazy(() => import('./pages/InvoiceManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_CREATE]
  },
  {
    path: ROUTE_PATHS.INVOICE_DETAIL,
    component: lazy(() => import('./pages/InvoiceManagement/Detail' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_VIEW]
  },
  {
    path: ROUTE_PATHS.BILLING_MANAGEMENT,
    component: lazy(() => import('./pages/BillingManagement')),
    requiredPermissions: [PERMISSIONS.BILLING_VIEW]
  },
  {
    path: ROUTE_PATHS.BILLING_CREATE,
    component: lazy(() => import('./pages/BillingManagement/New')),
    requiredPermissions: [PERMISSIONS.BILLING_CREATE]
  },
  {
    path: ROUTE_PATHS.BILLING_DETAIL,
    component: lazy(() => import('./pages/BillingManagement/Detail')),
    requiredPermissions: [PERMISSIONS.BILLING_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_MANAGEMENT,
    component: lazy(() => import('./pages/PurchaseOrderManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_VIEW]
  },
  {
    path: ROUTE_PATHS.CONTAINER_CREATE,
    exact: true,
    component: lazy(() => import('./pages/ContainerManagement/ShippingContainerPage')),
    requiredPermissions: [PERMISSIONS.CONTAINER_CREATE]
  },
  {
    path: ROUTE_PATHS.CONTAINER_DETAIL,
    exact: true,
    component: lazy(() => import('./pages/ContainerManagement/ShippingContainerPage')),
    requiredPermissions: [PERMISSIONS.CONTAINER_VIEW]
  },
  {
    path: ROUTE_PATHS.CONTAINER_MANAGEMENT,
    component: lazy(() => import('./pages/ContainerManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.CONTAINER_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_DELIVERY_MANAGEMENT,
    component: lazy(
      () => import('./pages/PurchaseOrderDeliveryManagement' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_DELIVERY_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_PRODUCTION_CALENDAR,
    component: lazy(
      () => import('./pages/PurchaseOrderProductionCalendar' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_TRACKING]
  },
  {
    path: ROUTE_PATHS.MY_PURCHASE_ORDER_MANAGEMENT,
    component: lazy(
      () => import('./pages/MyPurchaseOrderManagement' /* webpackChunkName: "app" */)
    ),
    allowedPermission: [PERMISSIONS.MY_PURCHASE_ORDER]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_CREATE_FROM_SALES_ORDER,
    component: lazy(
      () => import('./pages/PurchaseOrderManagement/New' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_CREATE]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_CREATE_FROM_SALES_ORDER_V2,
    component: lazy(
      () => import('./pages/PurchaseOrderManagement/New/v2' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_CREATE]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_DETAIL,
    component: lazy(
      () => import('./pages/PurchaseOrderManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_CARTON_LABEL_SCAN,
    component: lazy(() => import('./pages/PurchaseOrderManagement/CartonLabelScan')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.GOOD_RECEIPT_DETAIL,
    component: lazy(() => import('./pages/GoodReceiptManagement/Detail')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.GOOD_RECEIPT_LIST,
    component: lazy(() => import('./pages/GoodReceiptManagement')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.QC_WAITING_LIST,
    component: lazy(() => import('./pages/QcManagement/WaitingList')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.QC_INSPECTION_LIST,
    component: lazy(() => import('./pages/QcManagement')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.QC_INSPECTION_DETAIL,
    component: lazy(() => import('./pages/QcManagement/Detail')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_GOOD_RECEIPT_PENDING_LIST,
    component: lazy(() => import('./pages/GoodReceiptManagement/PendingList')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.GOOD_RECEIPT_CREATE,
    component: lazy(() => import('./pages/GoodReceiptManagement/New')),
    requiredPermissions: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
  },
  {
    path: ROUTE_PATHS.PURCHASE_ORDER_PROOF_DETAIL,
    component: lazy(() => import('./pages/PurchaseOrderProofDetail' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.PO_PROOF_VIEW]
  },
  {
    path: ROUTE_PATHS.RECEIPT_MANAGEMENT,
    component: lazy(() => import('./pages/ReceiptManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_VIEW]
  },
  {
    path: ROUTE_PATHS.RECEIPT_CREATE_FROM_INVOICE_PAYMENT,
    component: lazy(() => import('./pages/ReceiptManagement/New' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_CREATE]
  },
  {
    path: ROUTE_PATHS.RECEIPT_DETAIL,
    component: lazy(() => import('./pages/ReceiptManagement/Detail' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.INVOICE_VIEW]
  },
  {
    path: ROUTE_PATHS.QUOTATION_MANAGEMENT,
    component: lazy(() => import('./pages/QuotationManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: [PERMISSIONS.QUOTATION_VIEW]
  },
  {
    path: ROUTE_PATHS.QUOTATION_DETAIL,
    component: lazy(
      () => import('./pages/QuotationManagement/Detail' /* webpackChunkName: "app" */)
    ),
    requiredPermissions: [PERMISSIONS.QUOTATION_VIEW]
  },
  {
    path: ROUTE_PATHS.MANUAL,
    component: lazy(() => import('./pages/Manual' /* webpackChunkName: "app" */)),
    allowedRoles: [
      ROLES.ADMIN,
      ROLES.PROCUREMENT,
      ROLES.PROCUREMENT_MANAGER,
      ROLES.SALES,
      ROLES.SALES_MANAGER,
      ROLES.SUPER_ADMIN
    ]
  },
  {
    path: ROUTE_PATHS.USER_MANAGEMENT,
    component: lazy(() => import('./pages/AdminManagement' /* webpackChunkName: "app" */)),
    requiredPermissions: ['PERM_VIEW_USER_LIST']
  },
  {
    path: ROUTE_PATHS.USER_PERMISSION_MANAGEMENT,
    component: lazy(() => import('./pages/UserPermissionManagement' /* webpackChunkName: "app" */)),
    allowedRoles: [ROLES.SUPER_ADMIN]
  },
  {
    path: ROUTE_PATHS.ROOT,
    component: lazy(() => import('./pages/Home' /* webpackChunkName: "app" */))
  }
]);
