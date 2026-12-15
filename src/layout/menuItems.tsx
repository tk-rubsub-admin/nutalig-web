/* eslint-disable prettier/prettier */
import { useTranslation } from 'react-i18next';
import { ROUTE_PATHS } from 'routes';
import {
  Leaderboard,
  Home,
  Inventory2,
  ManageAccounts,
  Person,
  SettingsSuggest,
  Assignment,
  CurrencyExchange,
  FactCheck,
  Storefront,
  AttachMoney,
  Warehouse,
  AutoAwesome,
  RateReview
} from '@mui/icons-material';
import { ROLES } from 'auth/roles';
import { PERMISSIONS } from 'auth/permissions';
import { SidebarItemsType } from './Sidebar/types';
import { Motorcycle } from '@material-ui/icons';
import { PackageSearch } from 'lucide-react';

export function useMenuItems() {
  const { t } = useTranslation();

  const pagesSection = [
    {
      id: 'left_menu__home',
      title: t('sidebar.home'),
      href: ROUTE_PATHS.ROOT,
      icon: Home
    },
    {
      id: 'left_menu__dashboard',
      title: t('sidebar.dashboard'),
      href: ROUTE_PATHS.DASHBOARD,
      icon: Leaderboard,
      allowedPermission: [PERMISSIONS.DASHBOARD_VIEW]
    },
    {
      id: 'left_menu__openai_dashboard',
      title: 'แดชบอร์ด OpenAI',
      href: ROUTE_PATHS.OPENAI_DASHBOARD,
      icon: AutoAwesome,
      allowedRoles: [ROLES.SUPER_ADMIN]
    },
    // {
    //   id: 'left_menu__user_management',
    //   title: t('sidebar.userManagement.title'),
    //   href: ROUTE_PATHS.EMPLOYEE_MANAGEMENT,
    //   icon: Group,
    //   allowedRoles: [ROLES.SUPER_ADMIN]
    // },,
    {
      id: 'left_menu__approve_management',
      title: 'ผู้อนุมัติ',
      icon: FactCheck,
      allowedPermission: [
        PERMISSIONS.FINAL_PRICE_INQUIRY_VIEW,
        PERMISSIONS.AWAITING_APPROVE_VIEW,
        PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW
      ],
      children: [
        {
          id: 'left_menu__final_price_inquiry_management',
          title: 'รอสรุปราคา/ทบทวนราคาพิเศษ',
          href: ROUTE_PATHS.FINAL_PRICE_INQUIRY_MANAGEMENT,
          allowedPermission: [PERMISSIONS.FINAL_PRICE_INQUIRY_VIEW]
        },
        {
          id: 'left_menu__waiting_approve_rfq_management',
          title: 'รายการรออนุมัติ',
          href: ROUTE_PATHS.AWAITING_APPROVE_MANAGEMENT,
          allowedPermission: [PERMISSIONS.AWAITING_APPROVE_VIEW]
        },
        {
          id: 'left_menu__pending_supplier_payments',
          title: 'รายการรอชำระเงิน',
          href: ROUTE_PATHS.PENDING_SUPPLIER_PAYMENTS,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW]
        }
      ]
    }, {
      id: 'left_menu__accounting_management',
      title: 'ฝ่ายบัญชี',
      icon: AttachMoney,
      allowedPermission: [
        PERMISSIONS.AWAITING_INVOICE_PAYMENT_VIEW,
        PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW
      ],
      children: [
        {
          id: 'left_menu__awaiting_invoice_payment',
          title: 'รอรับชำระเงิน (ใบแจ้งหนี้)',
          href: ROUTE_PATHS.PENDING_INVOICE_PAYMENTS,
          allowedPermission: [PERMISSIONS.AWAITING_INVOICE_PAYMENT_VIEW]
        },
        {
          id: 'left_menu__awaiting_po_payment_settle',
          title: 'รอตั้งจ่าย (ใบสั่งซื้อ)',
          href: ROUTE_PATHS.PENDING_PURCHASE_ORDER_PAYMENTS,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW]
        },
        {
          id: 'left_menu__invoice',
          title: t('sidebar.documentManagement.invoice'),
          href: ROUTE_PATHS.INVOICE_MANAGEMENT,
          allowedPermission: [PERMISSIONS.INVOICE_VIEW]
        },
        {
          id: 'left_menu__billing',
          title: 'ใบวางบิล',
          href: ROUTE_PATHS.BILLING_MANAGEMENT,
          allowedPermission: [PERMISSIONS.BILLING_VIEW]
        },
        {
          id: 'left_menu__receipt',
          title: t('sidebar.documentManagement.receipt'),
          href: ROUTE_PATHS.RECEIPT_MANAGEMENT,
          allowedPermission: [PERMISSIONS.INVOICE_VIEW]
        }
      ]
    },
    {
      id: 'left_menu__sales_management',
      title: 'ฝ่ายขาย',
      icon: CurrencyExchange,
      allowedPermission: [
        PERMISSIONS.SALES_DASHBOARD,
        PERMISSIONS.RFQ_VIEW,
        PERMISSIONS.QUOTATION_VIEW,
        PERMISSIONS.SALE_ORDER_VIEW,
        PERMISSIONS.INVOICE_VIEW
      ],
      children: [
        {
          id: 'left_menu__sales_dashboard',
          title: 'แดชบอร์ดฝ่ายขาย',
          href: ROUTE_PATHS.SALES_DASHBOARD,
          allowedPermission: [PERMISSIONS.SALES_DASHBOARD]
        },
        {
          id: 'left_menu__rfq_management',
          title: t('sidebar.rfqManagement.title'),
          href: ROUTE_PATHS.RFQ_MANAGEMENT,
          allowedPermission: [PERMISSIONS.RFQ_VIEW]
        },
        {
          id: 'left_menu__quotation',
          title: t('sidebar.documentManagement.quotation'),
          href: ROUTE_PATHS.QUOTATION_MANAGEMENT,
          allowedPermission: [PERMISSIONS.QUOTATION_VIEW]
        },
        {
          id: 'left_menu__sales_order',
          title: t('sidebar.documentManagement.salesOrder'),
          href: ROUTE_PATHS.SALE_ORDER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.SALES_ORDER_VIEW]
        }
      ]
    },
    {
      id: 'left_menu__procurement_management',
      title: 'ฝ่ายจัดซื้อ',
      icon: Assignment,
      allowedPermission: [
        PERMISSIONS.PRICE_INQUIRY_VIEW,
        PERMISSIONS.PURCHASE_ORDER_VIEW,
        PERMISSIONS.CONTAINER_VIEW
      ],
      children: [
        {
          id: 'left_menu__price_inquiry_management',
          title: t('sidebar.priceInquiryManagement.title'),
          href: ROUTE_PATHS.PRICE_INQUIRY_MANAGEMENT,
          allowedPermission: [PERMISSIONS.PRICE_INQUIRY_VIEW]
        },
        {
          id: 'left_menu__ready_for_purchase_order',
          title: 'รอออกใบสั่งซื้อ',
          href: ROUTE_PATHS.AWAITING_SALE_ORDER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_VIEW]
        },
        {
          id: 'left_menu__purchase_order',
          title: t('sidebar.procurement.purchaseOrder'),
          href: ROUTE_PATHS.PURCHASE_ORDER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_VIEW]
        },
        {
          id: 'left_menu__purchase_order_production_calendar',
          title: 'ติดตามสถานะออเดอร์',
          href: ROUTE_PATHS.PURCHASE_ORDER_PRODUCTION_CALENDAR,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_TRACKING]
        },
        {
          id: 'left_menu__container_management',
          title: 'จัดการตู้คอนเทนเนอร์',
          href: ROUTE_PATHS.CONTAINER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.CONTAINER_VIEW]
        }
      ]
    }, {
      id: 'left_menu__store_management',
      title: 'ฝ่ายคลังสินค้า',
      icon: Warehouse,
      allowedPermission: [
        PERMISSIONS.AWAITING_INVOICE_PAYMENT_VIEW,
        PERMISSIONS.PURCHASE_ORDER_PAYMENT_VIEW,
        PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW,
        PERMISSIONS.PURCHASE_ORDER_DELIVERY_VIEW
      ],
      children: [
        {
          id: 'left_menu__transport_trip',
          title: 'เที่ยวส่ง',
          href: ROUTE_PATHS.PURCHASE_ORDER_DELIVERY_MANAGEMENT,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_DELIVERY_VIEW]
        },
        {
          id: 'left_menu__good_receipt_pending',
          title: 'รอออกเอกสารรับสินค้า',
          href: ROUTE_PATHS.PURCHASE_ORDER_GOOD_RECEIPT_PENDING_LIST,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
        },
        {
          id: 'left_menu__purchase_order_receive',
          title: 'ใบรับสินค้า',
          href: ROUTE_PATHS.GOOD_RECEIPT_LIST,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
        },
        {
          id: 'left_menu__purchase_order_sending',
          title: 'ใบส่งสินค้า',
          href: ROUTE_PATHS.GOOD_RECEIPT_LIST,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
        }
      ]
    }, {
      id: 'left_menu__qc_management',
      title: 'ฝ่าย QC',
      icon: PackageSearch,
      allowedPermission: [
        PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW
      ],
      children: [
        {
          id: 'left_menu__awaiting_qc_management',
          title: 'รอ QC',
          href: ROUTE_PATHS.QC_WAITING_LIST,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
        },
        {
          id: 'left_menu__qc_management',
          title: 'รายการ QC',
          href: ROUTE_PATHS.QC_INSPECTION_LIST,
          allowedPermission: [PERMISSIONS.PURCHASE_ORDER_RECEIVE_VIEW]
        },
        {
          id: 'left_menu__claim_management',
          title: 'เคลมสินค้า',
          href: ROUTE_PATHS.TRANSPORT_CONFIGURATION_MANAGEMENT,
          allowedPermission: [PERMISSIONS.TRANSPORT_CONFIG_VIEW]
        }
      ]
    }, {
      id: 'left_menu__transport_management',
      title: 'ขนส่ง',
      icon: Motorcycle,
      allowedPermission: [
        PERMISSIONS.TRANSPORT_CONFIG_VIEW
      ],
      children: [
        {
          id: 'left_menu__transport_configuration_management',
          title: 'ตั้งค่าขนส่ง',
          href: ROUTE_PATHS.TRANSPORT_CONFIGURATION_MANAGEMENT,
          allowedPermission: [PERMISSIONS.TRANSPORT_CONFIG_VIEW]
        },
        // {
        //   id: 'left_menu__sameple_delivery',
        //   title: 'จัดส่งตัวอย่าง',
        //   href: ROUTE_PATHS.TRANSPORT_CONFIGURATION_MANAGEMENT,
        //   allowedPermission: [PERMISSIONS.TRANSPORT_CONFIG_VIEW]
        // }
      ]
    },
    {
      id: 'left_menu__customer_management',
      title: 'ลูกค้า',
      icon: Person,
      allowedPermission: [PERMISSIONS.CUSTOMER_VIEW],
      children: [
        {
          id: 'left_menu__dashboard_customer',
          title: t('sidebar.customerManagement.dashboard'),
          href: ROUTE_PATHS.CUSTOMER_DASHBOARD,
          allowedPermission: [PERMISSIONS.CUSTOMER_VIEW]
        },
        {
          id: 'left_menu__customer',
          title: t('sidebar.customerManagement.title'),
          href: ROUTE_PATHS.CUSTOMER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.CUSTOMER_VIEW]
        },
        {
          id: 'left_menu__customer_feedback',
          title: 'Customer Feedback',
          href: ROUTE_PATHS.CUSTOMER_FEEDBACK_MANAGEMENT,
          allowedRoles: [
            ROLES.SUPER_ADMIN,
            ROLES.ADMIN,
            ROLES.SALES,
            ROLES.SALES_MANAGER,
            ROLES.PROCUREMENT,
            ROLES.PROCUREMENT_MANAGER,
            ROLES.STORE,
            ROLES.STORE_MANAGER
          ]
        }
      ]
    },
    {
      id: 'left_menu__supplier_management',
      title: 'Supplier',
      icon: Storefront,
      allowedPermission: [PERMISSIONS.SUPPLIER_VIEW],
      children: [
        {
          id: 'left_menu__supplier',
          title: 'โรงงาน',
          href: ROUTE_PATHS.SUPPLIER_MANAGEMENT,
          allowedPermission: [PERMISSIONS.SUPPLIER_VIEW]
        },
        {
          id: 'left_menu__supplier_shipping',
          title: 'ขนส่ง',
          href: ROUTE_PATHS.SUPPLIER_SHIPPING_MANAGEMENT,
          allowedPermission: [PERMISSIONS.SUPPLIER_VIEW]
        }
      ]
    },
    {
      id: 'left_menu__product_management',
      title: 'สินค้า',
      icon: Inventory2,
      allowedPermission: [PERMISSIONS.PRODUCT_FAMILY_VIEW, PERMISSIONS.COMPONENT_DICTIONARY_VIEW],
      children: [
        {
          id: 'left_menu__product_family_management',
          title: t('sidebar.productFamilyManagement.title'),
          href: ROUTE_PATHS.PRODUCT_FAMILY_MANAGEMENT,
          allowedPermission: [PERMISSIONS.PRODUCT_FAMILY_VIEW]
        },
        {
          id: 'left_menu__component_dictionary_management',
          title: 'Component Dictionary',
          href: ROUTE_PATHS.COMPONENT_DICTIONARY_MANAGEMENT,
          allowedPermission: [PERMISSIONS.COMPONENT_DICTIONARY_VIEW]
        }
      ]
    },
    {
      id: 'left_menu__administration',
      title: 'ระบบ',
      icon: SettingsSuggest,
      allowedPermission: [PERMISSIONS.EMPLOYEE_VIEW, PERMISSIONS.SYSTEM_CONFIG_VIEW],
      children: [
        {
          id: 'left_menu__employee_management',
          title: t('sidebar.employeeManagement.title'),
          href: ROUTE_PATHS.EMPLOYEE_MANAGEMENT,
          allowedPermission: [PERMISSIONS.EMPLOYEE_VIEW]
        },
        {
          id: 'left_menu__permission_management',
          title: t('sidebar.permissionManagement.title'),
          href: ROUTE_PATHS.USER_PERMISSION_MANAGEMENT,
          allowedRoles: [ROLES.SUPER_ADMIN]
        },
        {
          id: 'left_menu__system_config_management',
          title: t('sidebar.systemConfigManagement.title'),
          href: ROUTE_PATHS.SYSTEM_CONFIG_MANAGEMENT,
          allowedPermission: [PERMISSIONS.SYSTEM_CONFIG_VIEW]
        },
        {
          id: 'left_menu__scheduled_job_monitoring',
          title: 'Job Monitoring',
          href: ROUTE_PATHS.SCHEDULED_JOB_MONITORING,
          allowedRoles: [ROLES.SUPER_ADMIN]
        },
        {
          id: 'left_menu__release_note',
          title: 'Release Note',
          href: ROUTE_PATHS.RELEASE_NOTE,
          allowedPermission: [PERMISSIONS.SYSTEM_CONFIG_VIEW]
        }
      ]
    },
    {
      id: 'left_menu__account_setting',
      title: 'บัญชีของฉัน',
      icon: ManageAccounts,
      allowedPermission: [PERMISSIONS.ACCOUNT_SETTING_VIEW, PERMISSIONS.MANUAL_VIEW],
      children: [
        // {
        //   id: 'left_menu__change_password',
        //   title: t('sidebar.accountSetting.changePassword'),
        //   href: ROUTE_PATHS.CHANGE_PASSWORD,
        //   allowedRoles: [
        //     ROLES.ADMIN,
        //     ROLES.ADMIN_BKK,
        //     ROLES.ADMIN_PROVINCE,
        //     ROLES.ORDER_BKK,
        //     ROLES.ORDER_PROVINCE,
        //     ROLES.ACCOUNT,
        //     ROLES.ACCOUNT_ADMIN,
        //     ROLES.PROCUREMENT,
        //     ROLES.PROCUREMENT_ADMIN,
        //     ROLES.RECEIVER,
        //     ROLES.RECEIVER_PAK_KLONG,
        //     ROLES.SALES,
        //     ROLES.SALES_ADMIN,
        //     ROLES.SUPER_ADMIN
        //   ]
        // },
        {
          id: 'left_menu__manual',
          title: t('sidebar.accountSetting.manual'),
          href: ROUTE_PATHS.MANUAL,
          allowedPermission: [PERMISSIONS.MANUAL_VIEW]
        }
      ]
    }
  ] as unknown as SidebarItemsType[];

  const menuItems = [
    {
      title: t('sidebar.pages'),
      pages: pagesSection
    }
  ];

  return menuItems;
}

export default useMenuItems;
