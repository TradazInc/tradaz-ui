import { AllOrgPermission } from "@/lib/organizationAc";
import React from "react";
import { AiOutlineAccountBook } from "react-icons/ai";
import { BsCashCoin } from "react-icons/bs";
import { CgWebsite } from "react-icons/cg";
import { FaMoneyBillTrendUp, FaStore } from "react-icons/fa6";
import {
  LuCheck,
  LuFileText,
  LuHeart,
  LuLandmark,
  LuList,
  LuMail,
  LuMegaphone,
  LuMessageSquare,
  LuPackage,
  LuRefreshCw,
  LuRuler,
  LuScale,
  LuScanLine,
  LuSettings,
  LuShield,
  LuShoppingBag,
  LuStar,
  LuStore,
  LuTag,
  LuTicketPercent,
  LuTrendingDown,
  LuTrendingUp,
  LuTruck,
  LuUndo,
  LuUser,
  LuUserPlus,
  LuUsers,
  LuWallet,
} from "react-icons/lu";
import {
  MdDevices,
  MdOutlineAnalytics,
  MdOutlinePassword,
  MdOutlinePayment,
  MdOutlinePointOfSale,
  MdOutlineRoomPreferences,
  MdOutlineShoppingCartCheckout,
  MdOutlineSubscriptions,
} from "react-icons/md";
import { RxDashboard } from "react-icons/rx";

export interface SideMenuItem {
  label: string;
  icon: React.ReactNode;
  permission?: AllOrgPermission; // none = everyone sees it
  children?: (SideMenuItem & { path: string })[];
}

export const dashboardItems: SideMenuItem[] = [
  {
    label: "Dashboard",
    icon: <LuUser />,
    children: [
      { label: "Overview", icon: <RxDashboard />, path: "/" },
      {
        label: "Invitations",
        icon: <LuMail />,
        path: "/invitations",
      },
    ],
  },
  {
    label: "Account & Security",
    icon: <LuUser />,
    children: [
      { label: "Profile", icon: <LuUserPlus />, path: "/account" },
      {
        label: "Password",
        icon: <MdOutlinePassword />,
        path: "/account/security",
      },
      {
        label: "Active Devices",
        icon: <MdDevices />,
        path: "/account/devices",
      },
    ],
  },
  {
    label: "Preferences & Legal",
    icon: <LuSettings />,
    children: [
      {
        label: "App Preferences",
        icon: <MdOutlineRoomPreferences />,
        path: "/preferences",
      },
      { label: "Terms of Service", icon: <LuFileText />, path: "/terms" },
      { label: "Privacy Policies", icon: <LuShield />, path: "/privacy" },
    ],
  },
  {
    label: "Billing and Subscriptions",
    icon: <BsCashCoin />,
    children: [
      {
        label: "Plan Management",
        icon: <MdOutlineSubscriptions />,
        path: "/billing/plans",
      },
      {
        label: "Payment Methods",
        icon: <MdOutlinePayment />,
        path: "/billing/payment-methods",
      },
    ],
  },
];

export const businessItems: SideMenuItem[] = [
  {
    label: "Dashboard",
    icon: <LuUser />,
    children: [
      { label: "Branches", icon: <FaStore />, path: "/" },
      {
        label: "Analytics",
        icon: <MdOutlineAnalytics />,
        path: "/analytics",
        permission: { organization: ["update"] },
      },
    ],
  },
  {
    label: "Catalog & Inventory",
    icon: <LuShoppingBag />,
    children: [
      {
        label: "Products",
        icon: <LuPackage />,
        path: "/products",
        permission: { products: ["read"] },
      },
      {
        label: "Vendor Products",
        icon: <LuStore />,
        path: "/vendor-products",
        permission: { organization: ["update"] },
      },
      {
        label: "Categories",
        icon: <LuList />,
        path: "/product-categories",
        permission: { productCategories: ["create"] },
      },
      {
        label: "Sizes",
        icon: <LuRuler />,
        path: "/product-sizes",
        permission: { sizeTypes: ["create"] },
      },
    ],
  },
  {
    label: "Directory & CRM",
    icon: <LuUsers />,
    children: [
      {
        label: "Customers",
        icon: <LuUser />,
        path: "/customers",
        permission: { member: ["read"] },
      },
      {
        label: "Reviews",
        icon: <LuStar />,
        path: "/reviews",
        permission: { organization: ["update"] },
      },
      {
        label: "Staff",
        icon: <LuUsers />,
        path: "/staff",
        permission: { member: ["read"] },
      },
      {
        label: "Invitations",
        icon: <LuMail />,
        path: "/invitations",
        permission: { invitation: ["create"] },
      },
      {
        label: "Vendors",
        icon: <LuStore />,
        path: "/vendors",
        permission: { member: ["read"] },
      },
    ],
  },
  {
    label: "Finance & Sales",
    icon: <LuLandmark />,
    children: [
      {
        label: "Orders",
        icon: <LuFileText />,
        path: "/orders",
        permission: { orders: ["read"] },
      },
      {
        label: "Vendor Orders",
        icon: <LuStore />,
        path: "/vendor-orders",
        permission: { vendors: ["read"] },
      },
      {
        label: "Accounting",
        icon: <FaMoneyBillTrendUp />,
        path: "/accounting",
        permission: { organization: ["update"] },
      },
      {
        label: "Revenue",
        icon: <LuTrendingUp />,
        path: "/revenue",
        permission: { revenue: ["read"] },
      },
      {
        label: "Expenses",
        icon: <LuTrendingDown />,
        path: "/expenses",
        permission: { expense: ["read"] },
      },
      {
        label: "Payroll",
        icon: <LuWallet />,
        path: "/payroll",
        permission: { organization: ["update"] },
      },
    ],
  },
  {
    label: "Support & Disputes",
    icon: <LuScale />,
    children: [
      {
        label: "Customer Chats",
        icon: <LuMessageSquare />,
        path: "/chats",
        permission: { supportChats: ["update"] },
      },
      {
        label: "Product Exchanges",
        icon: <LuRefreshCw />,
        path: "/exchanges",
        permission: { organization: ["update"] },
      },
      {
        label: "Refund Requests",
        icon: <LuUndo />,
        path: "/disputes",
        permission: { organization: ["update"] },
      },
      {
        label: "Sales Reconciliation",
        icon: <LuCheck />,
        path: "/reconciliation",
        permission: { organization: ["update"] },
      },
    ],
  },
  {
    label: "Marketing & Engagement",
    icon: <LuMegaphone />,
    children: [
      {
        label: "Promotional Campaigns",
        icon: <LuTicketPercent />,
        path: "/promos",
        permission: { organization: ["update"] },
      },
      {
        label: "Loyalty Points",
        icon: <LuHeart />,
        path: "/loyalty-points",
        permission: { pointsConfig: ["read"] },
      },
      {
        label: "Discount Coupons",
        icon: <LuTag />,
        path: "/coupons",
        permission: { coupons: ["read"] },
      },
    ],
  },
  {
    label: "Configuration",
    icon: <LuSettings />,
    children: [
      {
        label: "Subaccounts",
        icon: <AiOutlineAccountBook />,
        path: "/subaccounts",
        permission: { subaccounts: ["read"] },
      },
      {
        label: "Logistics & Shipping",
        icon: <LuTruck />,
        path: "/shipping",
        permission: { shippingConfigs: ["read"] },
      },
      {
        label: "Storefront",
        icon: <CgWebsite />,
        path: "/storefront",
        permission: { uiConfig: ["upsert"] },
      },
      {
        label: "Roles & Permissions",
        icon: <LuShield />,
        path: "/roles",
        permission: { ac: ["create"] },
      },
    ],
  },
];

export const storeItems: SideMenuItem[] = [
  {
    label: "Dashboard",
    icon: <LuUser />,
    children: [
      { label: "Overview", icon: <RxDashboard />, path: "/" },
      {
        label: "Analytics",
        icon: <MdOutlineAnalytics />,
        path: "/analytics",
        permission: { organization: ["update"] },
      },
    ],
  },
  {
    label: "Point of Sale",
    icon: <LuScanLine />,
    children: [
      {
        label: "Cart Checkout",
        icon: <MdOutlineShoppingCartCheckout />,
        path: "/carts",
        permission: { cart: ["read"] },
      },
    ],
  },
  {
    label: "Finance & Sales",
    icon: <LuLandmark />,
    children: [
      {
        label: "Orders",
        icon: <LuFileText />,
        path: "/orders",
        permission: { orders: ["read"] },
      },
      {
        label: "Revenue",
        icon: <LuTrendingUp />,
        path: "/revenue",
        permission: { revenue: ["read"] },
      },
      {
        label: "Expenses",
        icon: <LuTrendingDown />,
        path: "/expenses",
        permission: { expense: ["read"] },
      },
    ],
  },
  {
    label: "Configuration",
    icon: <LuSettings />,
    children: [
      {
        label: "Terminal (POS)",
        icon: <MdOutlinePointOfSale />,
        path: "/point-of-sale",
        permission: { posConfig: ["read"] },
      },
    ],
  },
];
