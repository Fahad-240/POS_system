import { useState, useMemo } from "react";
import { toast, Toaster } from "sonner";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Truck,
  BarChart3, Settings, LogOut, Plus, Search, Edit2, Trash2,
  Eye, Printer, Moon, Sun, TrendingUp, DollarSign,
  AlertTriangle, X, Menu, Tag, Layers, FileText,
  CreditCard, Banknote, Receipt, ArrowUpRight, ArrowDownRight,
  ShoppingBag, BookOpen, Wallet, Bell, Scan, Package2,
  CheckCircle, Minus, Check, ChevronRight, Download
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart as RPieChart, Pie, Cell, Legend
} from "recharts";

// ── Types ──────────────────────────────────────────────────────────────────

interface Category { id: string; name: string; description: string; }
interface Product {
  id: string; sku: string; barcode: string; name: string; categoryId: string;
  brand: string; size: string; color: string; material: string;
  purchasePrice: number; sellingPrice: number; stock: number; minStock: number;
  status: "active" | "inactive";
}
interface Customer {
  id: string; name: string; phone: string; email: string; address: string;
  openingBalance: number; balance: number; createdAt: string;
}
interface Supplier {
  id: string; name: string; phone: string; email: string; address: string;
  company: string; balance: number; createdAt: string;
}
interface SaleItem { productId: string; name: string; sku: string; qty: number; price: number; total: number; }
interface Sale {
  id: string; invoiceNo: string; date: string; customerId: string | null;
  customerName: string; items: SaleItem[]; subtotal: number; discountAmt: number;
  taxAmt: number; total: number; paid: number; change: number; paymentMethod: "cash" | "card";
}
interface PurchaseItem { productId: string; name: string; qty: number; price: number; total: number; }
interface Purchase {
  id: string; invoiceNo: string; date: string; supplierId: string;
  supplierName: string; items: PurchaseItem[]; subtotal: number;
  discountAmt: number; taxAmt: number; total: number; paid: number;
}
interface Expense { id: string; date: string; category: string; description: string; amount: number; }
interface LedgerEntry {
  id: string; date: string; description: string; debit: number;
  credit: number; balance: number; entityId: string; entityType: "customer" | "supplier";
}
interface AppSettings {
  companyName: string; tagline: string; phone: string; email: string;
  address: string; currency: string; taxRate: number; receiptFooter: string;
}
interface CartItem { product: Product; qty: number; }

// ── Utilities ──────────────────────────────────────────────────────────────

const todayDate = new Date();
const fmtDate = (d: Date) => d.toISOString().split("T")[0];
const daysAgo = (n: number) => { const d = new Date(todayDate); d.setDate(d.getDate() - n); return fmtDate(d); };
let _idN = 2000;
const genId = () => `id_${++_idN}`;
const cur = (n: number, sym = "PKR") => `${sym} ${Math.round(n).toLocaleString("en-PK")}`;

// ── Demo Data ──────────────────────────────────────────────────────────────

const INIT_CATEGORIES: Category[] = [
  { id: "cat1", name: "Bedsheets", description: "Single, double, queen & king size bedsheets" },
  { id: "cat2", name: "Comforters", description: "Warm comforters and duvet covers" },
  { id: "cat3", name: "Blankets", description: "Woolen, fleece and electric blankets" },
  { id: "cat4", name: "Curtains", description: "Blackout, sheer and decorative curtains" },
  { id: "cat5", name: "Towels", description: "Bath, hand and face towels" },
  { id: "cat6", name: "Pillows", description: "Memory foam, hollow fiber and bamboo pillows" },
  { id: "cat7", name: "Mattress Protectors", description: "Waterproof and quilted mattress protectors" },
  { id: "cat8", name: "Cushion Covers", description: "Decorative cushion covers and sets" },
];

const INIT_PRODUCTS: Product[] = [
  { id: "p1", sku: "BS-KING-001", barcode: "100000000001", name: "King Size Cotton Bedsheet Set", categoryId: "cat1", brand: "DreamHome", size: 'King (108"×108")', color: "White", material: "100% Cotton", purchasePrice: 1200, sellingPrice: 1799, stock: 45, minStock: 10, status: "active" },
  { id: "p2", sku: "BS-QN-001", barcode: "100000000002", name: "Queen Microfiber Bedsheet", categoryId: "cat1", brand: "SleepWell", size: 'Queen (90"×108")', color: "Beige", material: "Microfiber", purchasePrice: 850, sellingPrice: 1299, stock: 32, minStock: 8, status: "active" },
  { id: "p3", sku: "BS-SGL-001", barcode: "100000000003", name: "Single Printed Bedsheet", categoryId: "cat1", brand: "FlowerPrint", size: 'Single (60"×90")', color: "Blue Floral", material: "Cotton Blend", purchasePrice: 650, sellingPrice: 999, stock: 18, minStock: 5, status: "active" },
  { id: "p4", sku: "CM-DOWN-001", barcode: "100000000004", name: "Premium Down Comforter", categoryId: "cat2", brand: "LuxeNights", size: "King Size", color: "White", material: "Polyester Fill", purchasePrice: 2500, sellingPrice: 3999, stock: 12, minStock: 5, status: "active" },
  { id: "p5", sku: "CM-REV-001", barcode: "100000000005", name: "Reversible Comforter", categoryId: "cat2", brand: "DualTone", size: "Double", color: "Grey/White", material: "Microfiber", purchasePrice: 1800, sellingPrice: 2799, stock: 8, minStock: 10, status: "active" },
  { id: "p6", sku: "BL-WOOL-001", barcode: "100000000006", name: "Pure Woolen Blanket", categoryId: "cat3", brand: "WoolCraft", size: '60"×80"', color: "Camel Brown", material: "100% Wool", purchasePrice: 1500, sellingPrice: 2299, stock: 25, minStock: 6, status: "active" },
  { id: "p7", sku: "BL-FLC-001", barcode: "100000000007", name: "Plush Fleece Blanket", categoryId: "cat3", brand: "CozyWrap", size: '50"×60"', color: "Navy Blue", material: "Micro Fleece", purchasePrice: 800, sellingPrice: 1299, stock: 5, minStock: 8, status: "active" },
  { id: "p8", sku: "CT-BLK-001", barcode: "100000000008", name: "Blackout Curtains (Pair)", categoryId: "cat4", brand: "DarkRoom", size: '52"×84"', color: "Charcoal", material: "100% Polyester", purchasePrice: 1200, sellingPrice: 1899, stock: 20, minStock: 5, status: "active" },
  { id: "p9", sku: "CT-SHR-001", barcode: "100000000009", name: "Sheer Voile Curtains (Pair)", categoryId: "cat4", brand: "LightFlow", size: '54"×96"', color: "Cream", material: "Voile", purchasePrice: 650, sellingPrice: 999, stock: 15, minStock: 5, status: "active" },
  { id: "p10", sku: "TW-BATH-001", barcode: "100000000010", name: "Egyptian Cotton Bath Towels (2pc)", categoryId: "cat5", brand: "SpaLux", size: '27"×54"', color: "White", material: "Egyptian Cotton", purchasePrice: 900, sellingPrice: 1499, stock: 30, minStock: 8, status: "active" },
  { id: "p11", sku: "TW-HAND-001", barcode: "100000000011", name: "Hand Towel Set (4pc)", categoryId: "cat5", brand: "SoftTouch", size: '16"×28"', color: "Sky Blue", material: "100% Cotton", purchasePrice: 450, sellingPrice: 749, stock: 22, minStock: 6, status: "active" },
  { id: "p12", sku: "PL-MEM-001", barcode: "100000000012", name: "Memory Foam Pillow", categoryId: "cat6", brand: "ErgoSleep", size: 'Standard (20"×26")', color: "White", material: "Memory Foam", purchasePrice: 1200, sellingPrice: 1999, stock: 18, minStock: 5, status: "active" },
  { id: "p13", sku: "PL-BAMB-001", barcode: "100000000013", name: "Bamboo Pillow Set (2pc)", categoryId: "cat6", brand: "EcoRest", size: 'Queen (20"×30")', color: "White", material: "Bamboo Fiber", purchasePrice: 950, sellingPrice: 1499, stock: 4, minStock: 6, status: "active" },
  { id: "p14", sku: "MP-KING-001", barcode: "100000000014", name: "Waterproof Mattress Protector King", categoryId: "cat7", brand: "SafeSleep", size: 'King (78"×80")', color: "White", material: "Waterproof Terry", purchasePrice: 800, sellingPrice: 1299, stock: 14, minStock: 5, status: "active" },
  { id: "p15", sku: "MP-QN-001", barcode: "100000000015", name: "Waterproof Mattress Protector Queen", categoryId: "cat7", brand: "SafeSleep", size: 'Queen (60"×80")', color: "White", material: "Waterproof Terry", purchasePrice: 650, sellingPrice: 999, stock: 10, minStock: 5, status: "active" },
  { id: "p16", sku: "CC-SET-001", barcode: "100000000016", name: "Cushion Cover Set (5pc)", categoryId: "cat8", brand: "HomeDecor", size: '16"×16"', color: "Multicolor", material: "100% Cotton", purchasePrice: 450, sellingPrice: 749, stock: 35, minStock: 10, status: "active" },
  { id: "p17", sku: "CC-VEL-001", barcode: "100000000017", name: "Velvet Cushion Covers (2pc)", categoryId: "cat8", brand: "VelvetLux", size: '18"×18"', color: "Royal Maroon", material: "Premium Velvet", purchasePrice: 550, sellingPrice: 899, stock: 28, minStock: 8, status: "active" },
  { id: "p18", sku: "BS-FIT-001", barcode: "100000000018", name: "Deep Pocket Fitted Sheet King", categoryId: "cat1", brand: "DreamHome", size: 'King (78"×80")', color: "Pure White", material: "100% Cotton", purchasePrice: 950, sellingPrice: 1499, stock: 20, minStock: 6, status: "active" },
  { id: "p19", sku: "TW-HTL-001", barcode: "100000000019", name: "Hotel Collection Bath Towel 700GSM", categoryId: "cat5", brand: "HotelGrade", size: '30"×56"', color: "White", material: "Egyptian Cotton 700GSM", purchasePrice: 350, sellingPrice: 599, stock: 3, minStock: 5, status: "active" },
  { id: "p20", sku: "BL-ELEC-001", barcode: "100000000020", name: "Electric Heated Blanket", categoryId: "cat3", brand: "WarmNest", size: 'Double (60"×80")', color: "Beige", material: "Polyester w/ Heating", purchasePrice: 3500, sellingPrice: 5499, stock: 6, minStock: 3, status: "active" },
];

const INIT_CUSTOMERS: Customer[] = [
  { id: "c1", name: "Ahmed Hassan", phone: "0300-1234567", email: "ahmed.hassan@gmail.com", address: "45 Garden Town, Lahore", openingBalance: 0, balance: 0, createdAt: daysAgo(90) },
  { id: "c2", name: "Sara Khan", phone: "0301-2345678", email: "sara.khan@yahoo.com", address: "12 Clifton Block 5, Karachi", openingBalance: 0, balance: -1500, createdAt: daysAgo(75) },
  { id: "c3", name: "Muhammad Ali", phone: "0302-3456789", email: "m.ali@outlook.com", address: "67 F-7/2, Islamabad", openingBalance: 0, balance: 0, createdAt: daysAgo(60) },
  { id: "c4", name: "Fatima Zahra", phone: "0303-4567890", email: "fatima.zahra@gmail.com", address: "23 Satellite Town, Rawalpindi", openingBalance: 0, balance: -2500, createdAt: daysAgo(45) },
  { id: "c5", name: "Usman Malik", phone: "0304-5678901", email: "usman.malik@gmail.com", address: "89 Peoples Colony, Faisalabad", openingBalance: 0, balance: 0, createdAt: daysAgo(40) },
  { id: "c6", name: "Ayesha Siddiqui", phone: "0305-6789012", email: "ayesha.s@yahoo.com", address: "34 Gulgasht Colony, Multan", openingBalance: 0, balance: -800, createdAt: daysAgo(35) },
  { id: "c7", name: "Bilal Ahmed", phone: "0306-7890123", email: "bilal.ahmed@gmail.com", address: "56 DHA Phase 6, Lahore", openingBalance: 0, balance: 0, createdAt: daysAgo(30) },
  { id: "c8", name: "Zainab Hussain", phone: "0307-8901234", email: "zainab.h@gmail.com", address: "78 PECHS, Karachi", openingBalance: 0, balance: 0, createdAt: daysAgo(25) },
  { id: "c9", name: "Imran Farooq", phone: "0308-9012345", email: "imran.f@outlook.com", address: "90 G-10, Islamabad", openingBalance: 0, balance: -3200, createdAt: daysAgo(20) },
  { id: "c10", name: "Mehwish Tariq", phone: "0309-0123456", email: "mehwish.t@yahoo.com", address: "12 Gulberg II, Lahore", openingBalance: 0, balance: 0, createdAt: daysAgo(15) },
];

const INIT_SUPPLIERS: Supplier[] = [
  { id: "sup1", name: "Premier Textile Mills", phone: "0321-1111111", email: "orders@premiertextile.com", address: "Industrial Area, Lahore", company: "Premier Textile Mills Ltd.", balance: 25000, createdAt: daysAgo(180) },
  { id: "sup2", name: "Royal Fabric House", phone: "0322-2222222", email: "sales@royalfabric.com", address: "Textile Market, Faisalabad", company: "Royal Fabric House Pvt. Ltd.", balance: 18000, createdAt: daysAgo(150) },
  { id: "sup3", name: "Elite Home Solutions", phone: "0323-3333333", email: "info@elitehome.com", address: "SITE Area, Karachi", company: "Elite Home Solutions", balance: 12000, createdAt: daysAgo(120) },
  { id: "sup4", name: "Dream Bedding Co.", phone: "0324-4444444", email: "purchase@dreambedding.com", address: "Blue Area, Islamabad", company: "Dream Bedding Co.", balance: 8500, createdAt: daysAgo(90) },
  { id: "sup5", name: "Cotton Kingdom", phone: "0325-5555555", email: "orders@cottonkingdom.pk", address: "Ring Road, Lahore", company: "Cotton Kingdom Industries", balance: 15000, createdAt: daysAgo(70) },
  { id: "sup6", name: "Linen Palace", phone: "0326-6666666", email: "linen@palace.com.pk", address: "Qasim Pur Colony, Multan", company: "Linen Palace Pvt. Ltd.", balance: 6000, createdAt: daysAgo(50) },
];

const INIT_SALES: Sale[] = [
  { id: "sale1", invoiceNo: "INV-0001", date: daysAgo(28), customerId: "c1", customerName: "Ahmed Hassan", items: [{ productId: "p1", name: "King Size Cotton Bedsheet Set", sku: "BS-KING-001", qty: 2, price: 1799, total: 3598 }, { productId: "p10", name: "Egyptian Cotton Bath Towels (2pc)", sku: "TW-BATH-001", qty: 1, price: 1499, total: 1499 }], subtotal: 5097, discountAmt: 0, taxAmt: 0, total: 5097, paid: 5097, change: 0, paymentMethod: "cash" },
  { id: "sale2", invoiceNo: "INV-0002", date: daysAgo(26), customerId: "c2", customerName: "Sara Khan", items: [{ productId: "p4", name: "Premium Down Comforter", sku: "CM-DOWN-001", qty: 1, price: 3999, total: 3999 }, { productId: "p12", name: "Memory Foam Pillow", sku: "PL-MEM-001", qty: 2, price: 1999, total: 3998 }], subtotal: 7997, discountAmt: 0, taxAmt: 0, total: 7997, paid: 6497, change: 0, paymentMethod: "cash" },
  { id: "sale3", invoiceNo: "INV-0003", date: daysAgo(24), customerId: "c3", customerName: "Muhammad Ali", items: [{ productId: "p8", name: "Blackout Curtains (Pair)", sku: "CT-BLK-001", qty: 2, price: 1899, total: 3798 }, { productId: "p9", name: "Sheer Voile Curtains (Pair)", sku: "CT-SHR-001", qty: 1, price: 999, total: 999 }], subtotal: 4797, discountAmt: 200, taxAmt: 0, total: 4597, paid: 4597, change: 0, paymentMethod: "card" },
  { id: "sale4", invoiceNo: "INV-0004", date: daysAgo(22), customerId: null, customerName: "Walk-in Customer", items: [{ productId: "p6", name: "Pure Woolen Blanket", sku: "BL-WOOL-001", qty: 1, price: 2299, total: 2299 }], subtotal: 2299, discountAmt: 0, taxAmt: 0, total: 2299, paid: 2299, change: 0, paymentMethod: "cash" },
  { id: "sale5", invoiceNo: "INV-0005", date: daysAgo(20), customerId: "c4", customerName: "Fatima Zahra", items: [{ productId: "p2", name: "Queen Microfiber Bedsheet", sku: "BS-QN-001", qty: 3, price: 1299, total: 3897 }, { productId: "p16", name: "Cushion Cover Set (5pc)", sku: "CC-SET-001", qty: 2, price: 749, total: 1498 }, { productId: "p17", name: "Velvet Cushion Covers (2pc)", sku: "CC-VEL-001", qty: 1, price: 899, total: 899 }], subtotal: 6294, discountAmt: 294, taxAmt: 0, total: 6000, paid: 3500, change: 0, paymentMethod: "cash" },
  { id: "sale6", invoiceNo: "INV-0006", date: daysAgo(18), customerId: "c5", customerName: "Usman Malik", items: [{ productId: "p14", name: "Waterproof Mattress Protector King", sku: "MP-KING-001", qty: 1, price: 1299, total: 1299 }, { productId: "p15", name: "Waterproof Mattress Protector Queen", sku: "MP-QN-001", qty: 1, price: 999, total: 999 }, { productId: "p1", name: "King Size Cotton Bedsheet Set", sku: "BS-KING-001", qty: 1, price: 1799, total: 1799 }], subtotal: 4097, discountAmt: 0, taxAmt: 411, total: 4508, paid: 4508, change: 0, paymentMethod: "card" },
  { id: "sale7", invoiceNo: "INV-0007", date: daysAgo(16), customerId: "c6", customerName: "Ayesha Siddiqui", items: [{ productId: "p11", name: "Hand Towel Set (4pc)", sku: "TW-HAND-001", qty: 3, price: 749, total: 2247 }, { productId: "p10", name: "Egyptian Cotton Bath Towels (2pc)", sku: "TW-BATH-001", qty: 1, price: 1499, total: 1499 }], subtotal: 3746, discountAmt: 146, taxAmt: 0, total: 3600, paid: 2800, change: 0, paymentMethod: "cash" },
  { id: "sale8", invoiceNo: "INV-0008", date: daysAgo(14), customerId: "c7", customerName: "Bilal Ahmed", items: [{ productId: "p20", name: "Electric Heated Blanket", sku: "BL-ELEC-001", qty: 1, price: 5499, total: 5499 }], subtotal: 5499, discountAmt: 0, taxAmt: 550, total: 6049, paid: 6049, change: 0, paymentMethod: "card" },
  { id: "sale9", invoiceNo: "INV-0009", date: daysAgo(12), customerId: "c8", customerName: "Zainab Hussain", items: [{ productId: "p3", name: "Single Printed Bedsheet", sku: "BS-SGL-001", qty: 2, price: 999, total: 1998 }, { productId: "p13", name: "Bamboo Pillow Set (2pc)", sku: "PL-BAMB-001", qty: 1, price: 1499, total: 1499 }], subtotal: 3497, discountAmt: 0, taxAmt: 0, total: 3497, paid: 3497, change: 0, paymentMethod: "cash" },
  { id: "sale10", invoiceNo: "INV-0010", date: daysAgo(10), customerId: "c9", customerName: "Imran Farooq", items: [{ productId: "p5", name: "Reversible Comforter", sku: "CM-REV-001", qty: 2, price: 2799, total: 5598 }, { productId: "p12", name: "Memory Foam Pillow", sku: "PL-MEM-001", qty: 2, price: 1999, total: 3998 }], subtotal: 9596, discountAmt: 196, taxAmt: 0, total: 9400, paid: 6200, change: 0, paymentMethod: "cash" },
  { id: "sale11", invoiceNo: "INV-0011", date: daysAgo(8), customerId: "c10", customerName: "Mehwish Tariq", items: [{ productId: "p18", name: "Deep Pocket Fitted Sheet King", sku: "BS-FIT-001", qty: 2, price: 1499, total: 2998 }, { productId: "p1", name: "King Size Cotton Bedsheet Set", sku: "BS-KING-001", qty: 1, price: 1799, total: 1799 }], subtotal: 4797, discountAmt: 0, taxAmt: 0, total: 4797, paid: 4797, change: 0, paymentMethod: "card" },
  { id: "sale12", invoiceNo: "INV-0012", date: daysAgo(6), customerId: null, customerName: "Walk-in Customer", items: [{ productId: "p7", name: "Plush Fleece Blanket", sku: "BL-FLC-001", qty: 2, price: 1299, total: 2598 }, { productId: "p6", name: "Pure Woolen Blanket", sku: "BL-WOOL-001", qty: 1, price: 2299, total: 2299 }], subtotal: 4897, discountAmt: 0, taxAmt: 0, total: 4897, paid: 4897, change: 0, paymentMethod: "cash" },
  { id: "sale13", invoiceNo: "INV-0013", date: daysAgo(4), customerId: "c1", customerName: "Ahmed Hassan", items: [{ productId: "p19", name: "Hotel Collection Bath Towel 700GSM", sku: "TW-HTL-001", qty: 4, price: 599, total: 2396 }], subtotal: 2396, discountAmt: 0, taxAmt: 240, total: 2636, paid: 2636, change: 0, paymentMethod: "cash" },
  { id: "sale14", invoiceNo: "INV-0014", date: daysAgo(2), customerId: "c3", customerName: "Muhammad Ali", items: [{ productId: "p2", name: "Queen Microfiber Bedsheet", sku: "BS-QN-001", qty: 2, price: 1299, total: 2598 }, { productId: "p11", name: "Hand Towel Set (4pc)", sku: "TW-HAND-001", qty: 2, price: 749, total: 1498 }], subtotal: 4096, discountAmt: 96, taxAmt: 0, total: 4000, paid: 4000, change: 0, paymentMethod: "card" },
  { id: "sale15", invoiceNo: "INV-0015", date: daysAgo(0), customerId: "c5", customerName: "Usman Malik", items: [{ productId: "p16", name: "Cushion Cover Set (5pc)", sku: "CC-SET-001", qty: 3, price: 749, total: 2247 }, { productId: "p8", name: "Blackout Curtains (Pair)", sku: "CT-BLK-001", qty: 1, price: 1899, total: 1899 }], subtotal: 4146, discountAmt: 146, taxAmt: 0, total: 4000, paid: 4000, change: 0, paymentMethod: "cash" },
];

const INIT_PURCHASES: Purchase[] = [
  { id: "pur1", invoiceNo: "PUR-0001", date: daysAgo(30), supplierId: "sup1", supplierName: "Premier Textile Mills", items: [{ productId: "p1", name: "King Size Cotton Bedsheet Set", qty: 30, price: 1200, total: 36000 }, { productId: "p18", name: "Deep Pocket Fitted Sheet King", qty: 20, price: 950, total: 19000 }], subtotal: 55000, discountAmt: 0, taxAmt: 0, total: 55000, paid: 30000 },
  { id: "pur2", invoiceNo: "PUR-0002", date: daysAgo(25), supplierId: "sup2", supplierName: "Royal Fabric House", items: [{ productId: "p4", name: "Premium Down Comforter", qty: 10, price: 2500, total: 25000 }, { productId: "p5", name: "Reversible Comforter", qty: 15, price: 1800, total: 27000 }], subtotal: 52000, discountAmt: 2000, taxAmt: 0, total: 50000, paid: 32000 },
  { id: "pur3", invoiceNo: "PUR-0003", date: daysAgo(20), supplierId: "sup3", supplierName: "Elite Home Solutions", items: [{ productId: "p8", name: "Blackout Curtains (Pair)", qty: 20, price: 1200, total: 24000 }, { productId: "p9", name: "Sheer Voile Curtains (Pair)", qty: 15, price: 650, total: 9750 }], subtotal: 33750, discountAmt: 1750, taxAmt: 0, total: 32000, paid: 20000 },
  { id: "pur4", invoiceNo: "PUR-0004", date: daysAgo(15), supplierId: "sup4", supplierName: "Dream Bedding Co.", items: [{ productId: "p6", name: "Pure Woolen Blanket", qty: 20, price: 1500, total: 30000 }, { productId: "p7", name: "Plush Fleece Blanket", qty: 10, price: 800, total: 8000 }], subtotal: 38000, discountAmt: 0, taxAmt: 0, total: 38000, paid: 29500 },
  { id: "pur5", invoiceNo: "PUR-0005", date: daysAgo(10), supplierId: "sup5", supplierName: "Cotton Kingdom", items: [{ productId: "p10", name: "Egyptian Cotton Bath Towels (2pc)", qty: 25, price: 900, total: 22500 }, { productId: "p11", name: "Hand Towel Set (4pc)", qty: 20, price: 450, total: 9000 }, { productId: "p19", name: "Hotel Collection Bath Towel 700GSM", qty: 10, price: 350, total: 3500 }], subtotal: 35000, discountAmt: 0, taxAmt: 0, total: 35000, paid: 20000 },
  { id: "pur6", invoiceNo: "PUR-0006", date: daysAgo(7), supplierId: "sup1", supplierName: "Premier Textile Mills", items: [{ productId: "p2", name: "Queen Microfiber Bedsheet", qty: 25, price: 850, total: 21250 }, { productId: "p3", name: "Single Printed Bedsheet", qty: 20, price: 650, total: 13000 }], subtotal: 34250, discountAmt: 1250, taxAmt: 0, total: 33000, paid: 15000 },
  { id: "pur7", invoiceNo: "PUR-0007", date: daysAgo(4), supplierId: "sup6", supplierName: "Linen Palace", items: [{ productId: "p12", name: "Memory Foam Pillow", qty: 15, price: 1200, total: 18000 }, { productId: "p13", name: "Bamboo Pillow Set (2pc)", qty: 10, price: 950, total: 9500 }], subtotal: 27500, discountAmt: 500, taxAmt: 0, total: 27000, paid: 21000 },
  { id: "pur8", invoiceNo: "PUR-0008", date: daysAgo(1), supplierId: "sup3", supplierName: "Elite Home Solutions", items: [{ productId: "p16", name: "Cushion Cover Set (5pc)", qty: 30, price: 450, total: 13500 }, { productId: "p17", name: "Velvet Cushion Covers (2pc)", qty: 20, price: 550, total: 11000 }, { productId: "p20", name: "Electric Heated Blanket", qty: 5, price: 3500, total: 17500 }], subtotal: 42000, discountAmt: 2000, taxAmt: 0, total: 40000, paid: 34000 },
];

const INIT_EXPENSES: Expense[] = [
  { id: "ex1", date: daysAgo(28), category: "Rent", description: "Monthly shop rent - current month", amount: 45000 },
  { id: "ex2", date: daysAgo(27), category: "Salary", description: "Staff salaries - 2 employees", amount: 60000 },
  { id: "ex3", date: daysAgo(25), category: "Electricity", description: "LESCO electricity bill", amount: 8500 },
  { id: "ex4", date: daysAgo(24), category: "Internet", description: "PTCL fiber - monthly plan", amount: 2500 },
  { id: "ex5", date: daysAgo(20), category: "Transport", description: "Goods transport from Faisalabad", amount: 5000 },
  { id: "ex6", date: daysAgo(18), category: "Miscellaneous", description: "Packaging materials (bags, boxes)", amount: 3200 },
  { id: "ex7", date: daysAgo(15), category: "Transport", description: "Local delivery charges", amount: 1800 },
  { id: "ex8", date: daysAgo(12), category: "Miscellaneous", description: "Shop cleaning and maintenance", amount: 2000 },
  { id: "ex9", date: daysAgo(5), category: "Electricity", description: "Generator fuel cost", amount: 3000 },
  { id: "ex10", date: daysAgo(2), category: "Miscellaneous", description: "Office stationery and printing", amount: 1500 },
];

const buildLedger = (): LedgerEntry[] => {
  const entries: LedgerEntry[] = [];
  const custBal: Record<string, number> = {};
  INIT_SALES.filter(s => s.customerId).forEach(s => {
    const owed = s.total - s.paid;
    const prev = custBal[s.customerId!] || 0;
    custBal[s.customerId!] = prev + owed;
    entries.push({ id: genId(), date: s.date, description: `Sale Invoice ${s.invoiceNo}`, debit: s.total, credit: s.paid, balance: custBal[s.customerId!], entityId: s.customerId!, entityType: "customer" });
  });
  const supBal: Record<string, number> = {};
  INIT_PURCHASES.forEach(p => {
    const owed = p.total - p.paid;
    const prev = supBal[p.supplierId] || 0;
    supBal[p.supplierId] = prev + owed;
    entries.push({ id: genId(), date: p.date, description: `Purchase Invoice ${p.invoiceNo}`, debit: p.total, credit: p.paid, balance: supBal[p.supplierId], entityId: p.supplierId, entityType: "supplier" });
  });
  return entries.sort((a, b) => a.date.localeCompare(b.date));
};

const INIT_LEDGER = buildLedger();

const INIT_SETTINGS: AppSettings = {
  companyName: "LuxeLinens & Home",
  tagline: "Premium Bedsheets & Home Textiles",
  phone: "0300-0000000",
  email: "info@luxelinens.pk",
  address: "Shop 12, Liberty Market, Lahore",
  currency: "PKR",
  taxRate: 10,
  receiptFooter: "Thank you for shopping! Exchange allowed within 7 days with receipt.",
};

const MONTHLY_DATA = [
  { month: "Jan", sales: 245000, purchases: 185000, expenses: 118000 },
  { month: "Feb", sales: 312000, purchases: 230000, expenses: 122000 },
  { month: "Mar", sales: 285000, purchases: 198000, expenses: 115000 },
  { month: "Apr", sales: 398000, purchases: 280000, expenses: 125000 },
  { month: "May", sales: 445000, purchases: 315000, expenses: 128000 },
  { month: "Jun", sales: 389000, purchases: 268000, expenses: 132500 },
  { month: "Jul", sales: 512000, purchases: 356000, expenses: 132500 },
];

const CAT_PIE = [
  { name: "Bedsheets", value: 35, color: "#4F46E5" },
  { name: "Comforters", value: 18, color: "#7C3AED" },
  { name: "Blankets", value: 15, color: "#2563EB" },
  { name: "Curtains", value: 12, color: "#0891B2" },
  { name: "Towels", value: 10, color: "#059669" },
  { name: "Others", value: 10, color: "#D97706" },
];

const EXPENSE_CATS = ["Rent", "Salary", "Electricity", "Internet", "Transport", "Miscellaneous"];

const pGradient = (color: string) => {
  const m: Record<string, string> = {
    "White": "from-gray-50 to-gray-100", "Pure White": "from-slate-50 to-slate-100",
    "Beige": "from-amber-50 to-amber-100", "Blue Floral": "from-blue-100 to-indigo-100",
    "Sky Blue": "from-sky-100 to-blue-100", "Grey/White": "from-gray-100 to-slate-200",
    "Camel Brown": "from-amber-100 to-orange-100", "Navy Blue": "from-blue-200 to-blue-300",
    "Charcoal": "from-gray-200 to-gray-300", "Cream": "from-yellow-50 to-amber-50",
    "Royal Maroon": "from-red-100 to-rose-200", "Multicolor": "from-pink-100 via-purple-100 to-blue-100",
  };
  return m[color] || "from-indigo-50 to-purple-50";
};

// ── UI Primitives ──────────────────────────────────────────────────────────

const Modal = ({ isOpen, onClose, title, children, size = "md" }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; size?: "sm" | "md" | "lg" | "xl"; }) => {
  if (!isOpen) return null;
  const sz = { sm: "max-w-md", md: "max-w-lg", lg: "max-w-2xl", xl: "max-w-5xl" }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-card border border-border rounded-2xl shadow-2xl w-full ${sz} max-h-[92vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><X size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};

const Confirm = ({ isOpen, onClose, onConfirm, title, message }: { isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p className="text-muted-foreground text-sm mb-6">{message}</p>
    <div className="flex gap-3">
      <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Cancel</button>
      <button onClick={() => { onConfirm(); onClose(); }} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors">Delete</button>
    </div>
  </Modal>
);

const Badge = ({ label, v }: { label: string; v: "success" | "danger" | "warning" | "info" | "neutral" | "purple"; }) => {
  const cls = { success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400", danger: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400", warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400", info: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400", neutral: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400", purple: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400" }[v];
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{label}</span>;
};

const Inp = ({ label, ...p }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
    <input {...p} className={`w-full px-3 py-2.5 bg-muted/60 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${p.className || ""}`} />
  </div>
);

const Sel = ({ label, children, ...p }: { label?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="space-y-1.5">
    {label && <label className="block text-sm font-medium text-foreground">{label}</label>}
    <select {...p} className={`w-full px-3 py-2.5 bg-muted/60 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ${p.className || ""}`}>{children}</select>
  </div>
);

const Btn = ({ children, variant = "primary", sz = "md", className = "", ...p }: { children: React.ReactNode; variant?: "primary" | "secondary" | "danger" | "ghost"; sz?: "sm" | "md" | "lg"; className?: string; } & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const vc = { primary: "bg-primary text-primary-foreground hover:opacity-90 shadow-sm", secondary: "bg-muted text-foreground hover:bg-accent border border-border", danger: "bg-red-500 text-white hover:bg-red-600", ghost: "text-muted-foreground hover:bg-muted hover:text-foreground" }[variant];
  const sc = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" }[sz];
  return <button {...p} className={`inline-flex items-center gap-2 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50 ${vc} ${sc} ${className}`}>{children}</button>;
};

const StatCard = ({ icon: Icon, label, value, sub, color, trend }: { icon: React.ElementType; label: string; value: string; sub?: string; color: string; trend?: { v: number; up: boolean }; }) => (
  <div className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}><Icon size={18} /></div>
      {trend && <span className={`flex items-center gap-0.5 text-xs font-semibold ${trend.up ? "text-emerald-600" : "text-red-500"}`}>{trend.up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{trend.v}%</span>}
    </div>
    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
    <p className="text-xl font-bold text-foreground font-mono leading-tight">{value}</p>
    {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
  </div>
);

const PH = ({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) => (
  <div className="flex items-center justify-between mb-6">
    <div><h1 className="text-xl font-bold text-foreground">{title}</h1>{sub && <p className="text-sm text-muted-foreground mt-0.5">{sub}</p>}</div>
    {action}
  </div>
);

const Empty = ({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3"><Icon size={24} className="text-muted-foreground" /></div>
    <h3 className="font-semibold text-foreground mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-xs">{desc}</p>
  </div>
);

const Th = ({ children, right }: { children: React.ReactNode; right?: boolean }) => (
  <th className={`py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground ${right ? "text-right" : "text-left"}`}>{children}</th>
);
const Td = ({ children, right, mono }: { children: React.ReactNode; right?: boolean; mono?: boolean }) => (
  <td className={`py-3 px-4 text-sm text-foreground ${right ? "text-right" : ""} ${mono ? "font-mono" : ""}`}>{children}</td>
);

// ── Navigation ─────────────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pos", label: "POS Billing", icon: ShoppingCart, highlight: true },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Tag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "suppliers", label: "Suppliers", icon: Truck },
  { id: "purchases", label: "Purchases", icon: ShoppingBag },
  { id: "sales", label: "Sales History", icon: Receipt },
  { id: "inventory", label: "Inventory", icon: Layers },
  { id: "cLedger", label: "Customer Ledger", icon: BookOpen },
  { id: "sLedger", label: "Supplier Ledger", icon: FileText },
  { id: "expenses", label: "Expenses", icon: Wallet },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

// ── Dashboard Page ─────────────────────────────────────────────────────────

function DashboardPage({ products, sales, purchases, customers, suppliers, expenses, settings }: {
  products: Product[]; sales: Sale[]; purchases: Purchase[]; customers: Customer[];
  suppliers: Supplier[]; expenses: Expense[]; settings: AppSettings;
}) {
  const today = fmtDate(new Date());
  const todaySales = sales.filter(s => s.date === today).reduce((a, s) => a + s.total, 0);
  const totalSales = sales.reduce((a, s) => a + s.total, 0);
  const calcProfit = (saleList: Sale[]) => saleList.reduce((sum, sale) => {
    const itemProfit = sale.items.reduce((s, item) => {
      const p = products.find(pr => pr.id === item.productId);
      return p ? s + (p.sellingPrice - p.purchasePrice) * item.qty : s;
    }, 0);
    return sum + itemProfit - sale.discountAmt;
  }, 0);
  const todayProfit = calcProfit(sales.filter(s => s.date === today));
  const totalProfit = calcProfit(sales);
  const invValue = products.reduce((a, p) => a + p.purchasePrice * p.stock, 0);
  const lowStock = products.filter(p => p.stock <= p.minStock && p.status === "active");
  const recentSales = [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const recentPurchases = [...purchases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const prodQty: Record<string, number> = {};
  sales.forEach(s => s.items.forEach(i => { prodQty[i.productId] = (prodQty[i.productId] || 0) + i.qty; }));
  const topProds = Object.entries(prodQty).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, qty]) => ({ p: products.find(pr => pr.id === id), qty })).filter(x => x.p);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Today's Sales" value={cur(todaySales, settings.currency)} color="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400" trend={{ v: 12, up: true }} />
        <StatCard icon={TrendingUp} label="Total Sales" value={cur(totalSales, settings.currency)} color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400" trend={{ v: 8, up: true }} />
        <StatCard icon={BarChart3} label="Today's Profit" value={cur(todayProfit, settings.currency)} color="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" trend={{ v: 5, up: true }} />
        <StatCard icon={Wallet} label="Total Profit" value={cur(totalProfit, settings.currency)} color="bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400" trend={{ v: 3, up: true }} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Layers} label="Inventory Value" value={cur(invValue, settings.currency)} color="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400" />
        <StatCard icon={Package} label="Products" value={String(products.length)} sub={`${lowStock.length} low stock`} color="bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400" />
        <StatCard icon={Users} label="Customers" value={String(customers.length)} color="bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-400" />
        <StatCard icon={Truck} label="Suppliers" value={String(suppliers.length)} color="bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Sales & Purchases Overview</h3>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={MONTHLY_DATA}>
              <defs>
                <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} /><stop offset="95%" stopColor="#4F46E5" stopOpacity={0} /></linearGradient>
                <linearGradient id="gPur" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0891B2" stopOpacity={0.2} /><stop offset="95%" stopColor="#0891B2" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`PKR ${v.toLocaleString()}`, ""]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="sales" name="Sales" stroke="#4F46E5" strokeWidth={2} fill="url(#gSales)" />
              <Area type="monotone" dataKey="purchases" name="Purchases" stroke="#0891B2" strokeWidth={2} fill="url(#gPur)" />
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{v}</span>} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={210}>
            <RPieChart>
              <Pie data={CAT_PIE} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={3} dataKey="value">
                {CAT_PIE.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, ""]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Legend iconType="circle" iconSize={7} formatter={v => <span style={{ fontSize: 10, color: "var(--muted-foreground)" }}>{v}</span>} />
            </RPieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Recent Sales</h3>
          <div className="space-y-1">
            {recentSales.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                <div><p className="text-sm font-semibold text-foreground">{s.invoiceNo}</p><p className="text-xs text-muted-foreground">{s.customerName} · {s.date}</p></div>
                <div className="text-right flex items-center gap-2">
                  <Badge label={s.paymentMethod} v={s.paymentMethod === "cash" ? "success" : "info"} />
                  <p className="text-sm font-mono font-bold text-foreground">{cur(s.total, settings.currency)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Low Stock Alert</h3>
            <Badge label={`${lowStock.length} items`} v={lowStock.length > 0 ? "danger" : "success"} />
          </div>
          {lowStock.length === 0 ? (
            <div className="flex items-center gap-2 text-emerald-600 py-4"><CheckCircle size={18} /><span className="text-sm font-medium">All products well stocked!</span></div>
          ) : (
            <div className="space-y-1">
              {lowStock.map(p => (
                <div key={p.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                  <div><p className="text-sm font-semibold text-foreground">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku}</p></div>
                  <div className="text-right"><p className="text-sm font-bold text-red-500 font-mono">{p.stock} left</p><p className="text-xs text-muted-foreground">Min: {p.minStock}</p></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold text-foreground mb-4">Best Selling Products</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border"><Th>#</Th><Th>Product</Th><Th>Category</Th><Th right>Units Sold</Th><Th right>Revenue</Th><Th right>Stock</Th></tr></thead>
            <tbody>
              {topProds.map(({ p, qty }, i) => p && (
                <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                  <Td><span className="w-7 h-7 rounded-lg bg-primary/10 text-primary text-xs font-bold inline-flex items-center justify-center">#{i + 1}</span></Td>
                  <Td><div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku}</p></div></Td>
                  <Td>{INIT_CATEGORIES.find(c => c.id === p.categoryId)?.name}</Td>
                  <Td right mono><span className="font-bold">{qty}</span></Td>
                  <Td right mono><span className="text-emerald-600 font-bold">{cur(qty * p.sellingPrice, settings.currency)}</span></Td>
                  <Td right><Badge label={String(p.stock)} v={p.stock <= p.minStock ? "danger" : "success"} /></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold text-foreground mb-4">Recent Purchases</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-border"><Th>Invoice</Th><Th>Supplier</Th><Th>Date</Th><Th right>Total</Th><Th right>Paid</Th><Th right>Balance</Th></tr></thead>
            <tbody>
              {recentPurchases.map(pur => (
                <tr key={pur.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                  <Td><span className="font-semibold text-primary">{pur.invoiceNo}</span></Td>
                  <Td>{pur.supplierName}</Td>
                  <Td>{pur.date}</Td>
                  <Td right mono>{cur(pur.total, settings.currency)}</Td>
                  <Td right mono><span className="text-emerald-600">{cur(pur.paid, settings.currency)}</span></Td>
                  <Td right mono><span className={pur.total - pur.paid > 0 ? "text-red-500 font-bold" : "text-emerald-600"}>{cur(pur.total - pur.paid, settings.currency)}</span></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── POS Billing Page ───────────────────────────────────────────────────────

function POSPage({ products, categories, customers, sales, setSales, setProducts, setCustomers, setLedger, settings }: {
  products: Product[]; categories: Category[]; customers: Customer[]; sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  setLedger: React.Dispatch<React.SetStateAction<LedgerEntry[]>>;
  settings: AppSettings;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selCat, setSelCat] = useState("all");
  const [search, setSearch] = useState("");
  const [barcode, setBarcode] = useState("");
  const [custId, setCustId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(settings.taxRate);
  const [payModal, setPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState<"cash" | "card">("cash");
  const [paidAmt, setPaidAmt] = useState("");
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const filtered = useMemo(() => products
    .filter(p => p.status === "active")
    .filter(p => selCat === "all" || p.categoryId === selCat)
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search) || p.sku.toLowerCase().includes(search.toLowerCase())),
    [products, selCat, search]);

  const subtotal = cart.reduce((a, i) => a + i.product.sellingPrice * i.qty, 0);
  const discAmt = Math.round(subtotal * discount / 100);
  const taxAmt = Math.round((subtotal - discAmt) * taxRate / 100);
  const total = subtotal - discAmt + taxAmt;
  const paid = parseFloat(paidAmt) || 0;
  const change = Math.max(0, paid - total);

  const addToCart = (p: Product) => {
    if (p.stock <= 0) { toast.error("Out of stock!"); return; }
    setCart(prev => {
      const ex = prev.find(i => i.product.id === p.id);
      if (ex) {
        if (ex.qty >= p.stock) { toast.error("Max stock reached!"); return prev; }
        return prev.map(i => i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const updateQty = (pid: string, delta: number) => {
    setCart(prev => prev.flatMap(i => {
      if (i.product.id !== pid) return [i];
      const nq = i.qty + delta;
      if (nq <= 0) return [];
      if (nq > i.product.stock) { toast.error("Cannot exceed available stock!"); return [i]; }
      return [{ ...i, qty: nq }];
    }));
  };

  const handleBarcodeKey = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    const p = products.find(pr => pr.barcode === barcode.trim());
    if (p) { addToCart(p); setBarcode(""); toast.success(`Added: ${p.name}`); }
    else toast.error("Product not found for this barcode");
  };

  const completeSale = () => {
    if (cart.length === 0) { toast.error("Cart is empty!"); return; }
    const customer = customers.find(c => c.id === custId) || null;
    const finalPaid = payMethod === "card" ? total : (parseFloat(paidAmt) || total);
    if (payMethod === "cash" && finalPaid < total) { toast.error("Insufficient payment amount!"); return; }
    const changeAmt = Math.max(0, finalPaid - total);

    const sale: Sale = {
      id: genId(),
      invoiceNo: `INV-${String(sales.length + 1).padStart(4, "0")}`,
      date: fmtDate(new Date()),
      customerId: custId || null,
      customerName: customer?.name || "Walk-in Customer",
      items: cart.map(i => ({ productId: i.product.id, name: i.product.name, sku: i.product.sku, qty: i.qty, price: i.product.sellingPrice, total: i.product.sellingPrice * i.qty })),
      subtotal, discountAmt: discAmt, taxAmt, total, paid: finalPaid, change: changeAmt, paymentMethod: payMethod,
    };

    setSales(prev => [sale, ...prev]);
    setProducts(prev => prev.map(p => {
      const ci = cart.find(i => i.product.id === p.id);
      return ci ? { ...p, stock: p.stock - ci.qty } : p;
    }));

    if (custId && customer) {
      const outstanding = total - finalPaid;
      setCustomers(prev => prev.map(c => c.id === custId ? { ...c, balance: c.balance - outstanding } : c));
      setLedger(prev => [{ id: genId(), date: fmtDate(new Date()), description: `Sale Invoice ${sale.invoiceNo}`, debit: total, credit: finalPaid, balance: (customer.balance || 0) - outstanding, entityId: custId, entityType: "customer" }, ...prev]);
    }

    toast.success(`Sale completed! ${sale.invoiceNo}`);
    setLastSale(sale);
    setCart([]); setCustId(""); setDiscount(0); setTaxRate(settings.taxRate);
    setPayModal(false); setPaidAmt("");
  };

  return (
    <div className="h-full flex gap-4 overflow-hidden" style={{ minHeight: "calc(100vh - 120px)" }}>
      {/* Left: Catalog */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div className="flex gap-2 mb-3">
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, SKU..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
          </div>
          <div className="relative w-44">
            <Scan size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={barcode} onChange={e => setBarcode(e.target.value)} onKeyDown={handleBarcodeKey} placeholder="Scan barcode..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
          </div>
        </div>
        <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {["all", ...categories.map(c => c.id)].map(id => {
            const label = id === "all" ? "All" : categories.find(c => c.id === id)?.name || "";
            return <button key={id} onClick={() => setSelCat(id)} className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${selCat === id ? "bg-primary text-primary-foreground shadow-sm" : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/40"}`}>{label}</button>;
          })}
        </div>
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
          {filtered.length === 0 ? <Empty icon={Package} title="No products found" desc="Try a different search or category." /> : (
            <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2.5">
              {filtered.map(p => {
                const cartQty = cart.find(i => i.product.id === p.id)?.qty || 0;
                const catName = categories.find(c => c.id === p.categoryId)?.name || "";
                return (
                  <button key={p.id} onClick={() => addToCart(p)} disabled={p.stock === 0}
                    className="bg-card border border-border rounded-xl p-3 text-left hover:border-primary/50 hover:shadow-md transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed relative group">
                    {cartQty > 0 && <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold z-10">{cartQty}</div>}
                    <div className={`w-full h-16 rounded-lg bg-gradient-to-br ${pGradient(p.color)} mb-2 flex items-center justify-center`}>
                      <Package2 size={22} className="text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5">{catName}</p>
                    <p className="text-xs font-semibold text-foreground leading-tight mb-1.5 line-clamp-2">{p.name}</p>
                    <p className="text-sm font-bold text-primary font-mono">{cur(p.sellingPrice, settings.currency)}</p>
                    <p className={`text-xs mt-0.5 font-medium ${p.stock <= p.minStock ? "text-red-500" : "text-muted-foreground"}`}>Stock: {p.stock}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 xl:w-88 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shrink-0" style={{ width: "22rem" }}>
        <div className="px-4 py-3 border-b border-border bg-muted/20">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Customer</p>
          <select value={custId} onChange={e => setCustId(e.target.value)} className="w-full px-3 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
            <option value="">Walk-in Customer</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <ShoppingCart size={36} className="text-muted-foreground mb-3 opacity-30" />
              <p className="text-sm font-medium text-muted-foreground">Cart is empty</p>
              <p className="text-xs text-muted-foreground mt-1">Click products to add them</p>
            </div>
          ) : (
            <div className="p-3 space-y-1.5">
              {cart.map(item => (
                <div key={item.product.id} className="flex items-center gap-2 bg-muted/30 rounded-xl p-2.5">
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${pGradient(item.product.color)} flex items-center justify-center shrink-0`}>
                    <Package2 size={14} className="text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{item.product.name}</p>
                    <p className="text-xs text-primary font-mono font-bold">{cur(item.product.sellingPrice * item.qty, settings.currency)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => updateQty(item.product.id, -1)} className="w-6 h-6 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-colors"><Minus size={11} /></button>
                    <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                    <button onClick={() => updateQty(item.product.id, 1)} className="w-6 h-6 rounded-lg bg-muted hover:bg-border flex items-center justify-center transition-colors"><Plus size={11} /></button>
                    <button onClick={() => setCart(prev => prev.filter(i => i.product.id !== item.product.id))} className="w-6 h-6 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center transition-colors ml-0.5"><X size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Discount %</label>
              <input type="number" value={discount} onChange={e => setDiscount(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))} className="w-full mt-1 px-2.5 py-1.5 bg-muted/60 border border-border rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" min={0} max={100} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium">Tax %</label>
              <input type="number" value={taxRate} onChange={e => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))} className="w-full mt-1 px-2.5 py-1.5 bg-muted/60 border border-border rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" min={0} />
            </div>
          </div>

          <div className="bg-muted/40 rounded-xl p-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal ({cart.length} items)</span><span className="font-mono">{cur(subtotal, settings.currency)}</span></div>
            {discAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({discount}%)</span><span className="font-mono">-{cur(discAmt, settings.currency)}</span></div>}
            {taxAmt > 0 && <div className="flex justify-between text-muted-foreground"><span>Tax ({taxRate}%)</span><span className="font-mono">+{cur(taxAmt, settings.currency)}</span></div>}
            <div className="flex justify-between font-bold text-foreground text-sm pt-1.5 border-t border-border"><span>TOTAL</span><span className="font-mono text-primary">{cur(total, settings.currency)}</span></div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setCart([])} className="px-3 py-2.5 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors">Clear</button>
            <button onClick={() => { if (cart.length === 0) { toast.error("Cart is empty!"); return; } setPayModal(true); }} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2">
              <CreditCard size={16} /> Process Payment
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal isOpen={payModal} onClose={() => setPayModal(false)} title="Process Payment" size="sm">
        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Amount Due</p>
            <p className="text-3xl font-bold text-primary font-mono">{cur(total, settings.currency)}</p>
            <p className="text-xs text-muted-foreground mt-1">{cart.length} item{cart.length !== 1 ? "s" : ""} · {cart.reduce((a, i) => a + i.qty, 0)} units</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground mb-2">Payment Method</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setPayMethod("cash")} className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all ${payMethod === "cash" ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}><Banknote size={16} />Cash</button>
              <button onClick={() => setPayMethod("card")} className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all ${payMethod === "card" ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}><CreditCard size={16} />Card</button>
            </div>
          </div>
          {payMethod === "cash" ? (
            <div>
              <label className="text-sm font-semibold text-foreground mb-1.5 block">Amount Received</label>
              <input type="number" value={paidAmt} onChange={e => setPaidAmt(e.target.value)} placeholder={`Enter amount in ${settings.currency}...`} className="w-full px-4 py-3 bg-muted/60 border border-border rounded-xl text-lg font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" autoFocus />
              {paid >= total && paid > 0 && (
                <div className="mt-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl flex justify-between">
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Change</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{cur(change, settings.currency)}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-center">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Card payment of {cur(total, settings.currency)} will be processed via POS terminal.</p>
            </div>
          )}
          <div className="flex gap-3">
            <Btn variant="secondary" className="flex-1" onClick={() => setPayModal(false)}>Cancel</Btn>
            <Btn variant="primary" className="flex-1" onClick={completeSale}><Check size={15} />Complete Sale</Btn>
          </div>
        </div>
      </Modal>

      {/* Invoice Modal */}
      <Modal isOpen={!!lastSale} onClose={() => setLastSale(null)} title="Sale Invoice" size="md">
        {lastSale && (
          <div className="space-y-4">
            <div className="text-center pb-4 border-b border-border">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3"><CheckCircle size={24} className="text-primary" /></div>
              <h2 className="font-bold text-lg text-foreground">{settings.companyName}</h2>
              <p className="text-xs text-muted-foreground">{settings.tagline}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{settings.address} · {settings.phone}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground text-xs">Invoice No.</p><p className="font-bold text-primary">{lastSale.invoiceNo}</p></div>
              <div className="text-right"><p className="text-muted-foreground text-xs">Date</p><p className="font-semibold">{lastSale.date}</p></div>
              <div><p className="text-muted-foreground text-xs">Customer</p><p className="font-semibold">{lastSale.customerName}</p></div>
              <div className="text-right"><p className="text-muted-foreground text-xs">Payment</p><Badge label={lastSale.paymentMethod} v={lastSale.paymentMethod === "cash" ? "success" : "info"} /></div>
            </div>
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border"><th className="text-left py-2 text-xs text-muted-foreground font-semibold uppercase">Item</th><th className="text-center py-2 text-xs text-muted-foreground font-semibold uppercase">Qty</th><th className="text-right py-2 text-xs text-muted-foreground font-semibold uppercase">Price</th><th className="text-right py-2 text-xs text-muted-foreground font-semibold uppercase">Total</th></tr></thead>
              <tbody>
                {lastSale.items.map((item, i) => (
                  <tr key={i} className="border-b border-border/50 last:border-0">
                    <td className="py-2"><p className="font-medium text-foreground">{item.name}</p><p className="text-xs text-muted-foreground">{item.sku}</p></td>
                    <td className="py-2 text-center font-mono">{item.qty}</td>
                    <td className="py-2 text-right font-mono">{cur(item.price, settings.currency)}</td>
                    <td className="py-2 text-right font-mono font-semibold">{cur(item.total, settings.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1.5 text-sm bg-muted/30 rounded-xl p-3">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="font-mono">{cur(lastSale.subtotal, settings.currency)}</span></div>
              {lastSale.discountAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span className="font-mono">-{cur(lastSale.discountAmt, settings.currency)}</span></div>}
              {lastSale.taxAmt > 0 && <div className="flex justify-between text-muted-foreground"><span>Tax</span><span className="font-mono">+{cur(lastSale.taxAmt, settings.currency)}</span></div>}
              <div className="flex justify-between font-bold text-foreground text-base pt-1.5 border-t border-border"><span>Total</span><span className="font-mono text-primary">{cur(lastSale.total, settings.currency)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Paid ({lastSale.paymentMethod})</span><span className="font-mono">{cur(lastSale.paid, settings.currency)}</span></div>
              {lastSale.change > 0 && <div className="flex justify-between text-emerald-600 font-semibold"><span>Change</span><span className="font-mono">{cur(lastSale.change, settings.currency)}</span></div>}
            </div>
            <p className="text-center text-xs text-muted-foreground pt-2 border-t border-border">{settings.receiptFooter}</p>
            <div className="flex gap-3">
              <Btn variant="secondary" className="flex-1" onClick={() => setLastSale(null)}>Close</Btn>
              <Btn variant="primary" className="flex-1" onClick={() => { toast.success("Receipt sent to printer!"); window.print(); }}><Printer size={15} />Print Receipt</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Products Page ──────────────────────────────────────────────────────────

function ProductsPage({ products, categories, setProducts, settings }: { products: Product[]; categories: Category[]; setProducts: React.Dispatch<React.SetStateAction<Product[]>>; settings: AppSettings; }) {
  const BLANK: Omit<Product, "id"> = { sku: "", barcode: "", name: "", categoryId: "cat1", brand: "", size: "", color: "", material: "", purchasePrice: 0, sellingPrice: 0, stock: 0, minStock: 5, status: "active" };
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modal, setModal] = useState<{ type: "add" | "edit" | "delete" | "barcode" | null; item?: Product }>({ type: null });
  const [form, setForm] = useState<Omit<Product, "id">>(BLANK);
  const [page, setPage] = useState(1);
  const PER = 10;

  const filtered = useMemo(() => products.filter(p =>
    (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)) &&
    (catFilter === "all" || p.categoryId === catFilter) &&
    (statusFilter === "all" || p.status === statusFilter)
  ), [products, search, catFilter, statusFilter]);

  const paged = filtered.slice((page - 1) * PER, page * PER);
  const pages = Math.ceil(filtered.length / PER);

  const openAdd = () => { setForm(BLANK); setModal({ type: "add" }); };
  const openEdit = (p: Product) => { setForm({ sku: p.sku, barcode: p.barcode, name: p.name, categoryId: p.categoryId, brand: p.brand, size: p.size, color: p.color, material: p.material, purchasePrice: p.purchasePrice, sellingPrice: p.sellingPrice, stock: p.stock, minStock: p.minStock, status: p.status }); setModal({ type: "edit", item: p }); };
  const openDelete = (p: Product) => setModal({ type: "delete", item: p });

  const save = () => {
    if (!form.name || !form.sku) { toast.error("Name and SKU are required!"); return; }
    if (modal.type === "add") {
      setProducts(prev => [{ ...form, id: genId() }, ...prev]);
      toast.success("Product added successfully!");
    } else if (modal.item) {
      setProducts(prev => prev.map(p => p.id === modal.item!.id ? { ...modal.item!, ...form } : p));
      toast.success("Product updated successfully!");
    }
    setModal({ type: null });
  };

  const del = () => {
    if (modal.item) { setProducts(prev => prev.filter(p => p.id !== modal.item!.id)); toast.success("Product deleted!"); }
  };

  const fv = (k: keyof Omit<Product, "id">, val: string | number) => setForm(prev => ({ ...prev, [k]: val }));

  return (
    <div>
      <PH title="Products" sub={`${products.length} total products`} action={<Btn onClick={openAdd}><Plus size={15} />Add Product</Btn>} />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
        </div>
        <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1); }} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/40 border-b border-border"><tr><Th>Product</Th><Th>Category</Th><Th>Brand</Th><Th right>Purchase</Th><Th right>Selling</Th><Th right>Stock</Th><Th>Status</Th><Th right>Actions</Th></tr></thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={8}><Empty icon={Package} title="No products found" desc="Try adjusting your search or filters." /></td></tr>
              ) : paged.map(p => (
                <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                  <Td><div className="flex items-center gap-3"><div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${pGradient(p.color)} flex items-center justify-center shrink-0`}><Package2 size={14} className="text-gray-400" /></div><div><p className="font-semibold text-foreground">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku} · {p.barcode}</p></div></div></Td>
                  <Td>{categories.find(c => c.id === p.categoryId)?.name}</Td>
                  <Td>{p.brand}</Td>
                  <Td right mono>{cur(p.purchasePrice, settings.currency)}</Td>
                  <Td right mono><span className="text-primary font-bold">{cur(p.sellingPrice, settings.currency)}</span></Td>
                  <Td right><span className={`font-mono font-bold ${p.stock <= p.minStock ? "text-red-500" : "text-foreground"}`}>{p.stock}</span>{p.stock <= p.minStock && <AlertTriangle size={12} className="inline ml-1 text-amber-500" />}</Td>
                  <Td><Badge label={p.status} v={p.status === "active" ? "success" : "neutral"} /></Td>
                  <Td right>
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => setModal({ type: "barcode", item: p })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Receipt size={14} /></button>
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={14} /></button>
                      <button onClick={() => openDelete(p)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">Showing {(page - 1) * PER + 1}–{Math.min(page * PER, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-1">
              {Array.from({ length: pages }, (_, i) => <button key={i} onClick={() => setPage(i + 1)} className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${page === i + 1 ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}>{i + 1}</button>)}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal.type === "add" || modal.type === "edit"} onClose={() => setModal({ type: null })} title={modal.type === "add" ? "Add New Product" : "Edit Product"} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Inp label="Product Name *" value={form.name} onChange={e => fv("name", e.target.value)} placeholder="e.g. King Size Bedsheet" className="col-span-2" />
          <Inp label="SKU *" value={form.sku} onChange={e => fv("sku", e.target.value)} placeholder="e.g. BS-KING-001" />
          <Inp label="Barcode" value={form.barcode} onChange={e => fv("barcode", e.target.value)} placeholder="e.g. 100000000001" />
          <Sel label="Category" value={form.categoryId} onChange={e => fv("categoryId", e.target.value)}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Sel>
          <Inp label="Brand" value={form.brand} onChange={e => fv("brand", e.target.value)} placeholder="e.g. DreamHome" />
          <Inp label="Size" value={form.size} onChange={e => fv("size", e.target.value)} placeholder='e.g. King (108"×108")' />
          <Inp label="Color" value={form.color} onChange={e => fv("color", e.target.value)} placeholder="e.g. White" />
          <Inp label="Material" value={form.material} onChange={e => fv("material", e.target.value)} placeholder="e.g. 100% Cotton" />
          <Inp label={`Purchase Price (${settings.currency})`} type="number" value={form.purchasePrice} onChange={e => fv("purchasePrice", parseFloat(e.target.value) || 0)} />
          <Inp label={`Selling Price (${settings.currency})`} type="number" value={form.sellingPrice} onChange={e => fv("sellingPrice", parseFloat(e.target.value) || 0)} />
          <Inp label="Current Stock" type="number" value={form.stock} onChange={e => fv("stock", parseInt(e.target.value) || 0)} />
          <Inp label="Minimum Stock" type="number" value={form.minStock} onChange={e => fv("minStock", parseInt(e.target.value) || 0)} />
          <Sel label="Status" value={form.status} onChange={e => fv("status", e.target.value)}>
            <option value="active">Active</option><option value="inactive">Inactive</option>
          </Sel>
        </div>
        <div className="flex gap-3 mt-6">
          <Btn variant="secondary" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Btn>
          <Btn variant="primary" className="flex-1" onClick={save}><Check size={15} />{modal.type === "add" ? "Add Product" : "Save Changes"}</Btn>
        </div>
      </Modal>

      <Confirm isOpen={modal.type === "delete"} onClose={() => setModal({ type: null })} onConfirm={del} title="Delete Product" message={`Are you sure you want to delete "${modal.item?.name}"? This action cannot be undone.`} />

      <Modal isOpen={modal.type === "barcode"} onClose={() => setModal({ type: null })} title="Product Barcode" size="sm">
        {modal.item && (
          <div className="text-center space-y-4">
            <div className="bg-muted/40 rounded-xl p-6">
              <div className="flex gap-0.5 justify-center mb-3">{modal.item.barcode.split("").map((_, i) => <div key={i} className={`bg-foreground rounded-sm ${i % 3 === 0 ? "w-1 h-12" : i % 2 === 0 ? "w-0.5 h-12" : "w-0.5 h-10"}`} />)}</div>
              <p className="font-mono font-bold text-xl tracking-widest">{modal.item.barcode}</p>
            </div>
            <div><p className="font-semibold text-foreground">{modal.item.name}</p><p className="text-sm text-muted-foreground">{modal.item.sku}</p></div>
            <Btn variant="primary" className="w-full" onClick={() => { toast.success("Barcode sent to printer!"); window.print(); }}><Printer size={15} />Print Barcode</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Categories Page ────────────────────────────────────────────────────────

function CategoriesPage({ categories, setCategories, products }: { categories: Category[]; setCategories: React.Dispatch<React.SetStateAction<Category[]>>; products: Product[]; }) {
  const [modal, setModal] = useState<{ type: "add" | "edit" | "delete" | null; item?: Category }>({ type: null });
  const [form, setForm] = useState({ name: "", description: "" });
  const [search, setSearch] = useState("");

  const filtered = categories.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  const save = () => {
    if (!form.name) { toast.error("Category name is required!"); return; }
    if (modal.type === "add") { setCategories(prev => [...prev, { ...form, id: genId() }]); toast.success("Category added!"); }
    else if (modal.item) { setCategories(prev => prev.map(c => c.id === modal.item!.id ? { ...c, ...form } : c)); toast.success("Category updated!"); }
    setModal({ type: null });
  };

  const del = () => { if (modal.item) { setCategories(prev => prev.filter(c => c.id !== modal.item!.id)); toast.success("Category deleted!"); } };
  const catColors = ["bg-indigo-100 text-indigo-600", "bg-purple-100 text-purple-600", "bg-blue-100 text-blue-600", "bg-cyan-100 text-cyan-600", "bg-emerald-100 text-emerald-600", "bg-amber-100 text-amber-600", "bg-rose-100 text-rose-600", "bg-orange-100 text-orange-600"];

  return (
    <div>
      <PH title="Categories" sub={`${categories.length} product categories`} action={<Btn onClick={() => { setForm({ name: "", description: "" }); setModal({ type: "add" }); }}><Plus size={15} />Add Category</Btn>} />
      <div className="relative mb-5 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search categories..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((cat, idx) => {
          const count = products.filter(p => p.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${catColors[idx % catColors.length]}`}>
                  {["🛏️", "🌸", "🧣", "🪟", "🛁", "💤", "🛡️", "🎨"][idx % 8]}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setForm({ name: cat.name, description: cat.description }); setModal({ type: "edit", item: cat }); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={13} /></button>
                  <button onClick={() => setModal({ type: "delete", item: cat })} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={13} /></button>
                </div>
              </div>
              <h3 className="font-bold text-foreground mb-1">{cat.name}</h3>
              <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{cat.description}</p>
              <Badge label={`${count} products`} v="info" />
            </div>
          );
        })}
      </div>
      <Modal isOpen={modal.type === "add" || modal.type === "edit"} onClose={() => setModal({ type: null })} title={modal.type === "add" ? "Add Category" : "Edit Category"} size="sm">
        <div className="space-y-4">
          <Inp label="Category Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Bedsheets" />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description..." className="w-full px-3 py-2.5 bg-muted/60 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none h-20" />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Btn variant="secondary" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Btn>
          <Btn variant="primary" className="flex-1" onClick={save}><Check size={15} />{modal.type === "add" ? "Add" : "Save"}</Btn>
        </div>
      </Modal>
      <Confirm isOpen={modal.type === "delete"} onClose={() => setModal({ type: null })} onConfirm={del} title="Delete Category" message={`Delete "${modal.item?.name}"? Products in this category will not be deleted.`} />
    </div>
  );
}

// ── Customers Page ─────────────────────────────────────────────────────────

function CustomersPage({ customers, setCustomers, sales, ledger, settings }: { customers: Customer[]; setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>; sales: Sale[]; ledger: LedgerEntry[]; settings: AppSettings; }) {
  const BLANK = { name: "", phone: "", email: "", address: "", openingBalance: 0 };
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ type: "add" | "edit" | "delete" | "view" | null; item?: Customer }>({ type: null });
  const [form, setForm] = useState(BLANK);

  const filtered = customers.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search) || c.email.toLowerCase().includes(search.toLowerCase()));

  const save = () => {
    if (!form.name || !form.phone) { toast.error("Name and phone are required!"); return; }
    if (modal.type === "add") { setCustomers(prev => [{ ...form, id: genId(), balance: -form.openingBalance, createdAt: fmtDate(new Date()) }, ...prev]); toast.success("Customer added!"); }
    else if (modal.item) { setCustomers(prev => prev.map(c => c.id === modal.item!.id ? { ...c, name: form.name, phone: form.phone, email: form.email, address: form.address } : c)); toast.success("Customer updated!"); }
    setModal({ type: null });
  };
  const del = () => { if (modal.item) { setCustomers(prev => prev.filter(c => c.id !== modal.item!.id)); toast.success("Customer deleted!"); } };
  const fv = (k: string, v: string | number) => setForm(prev => ({ ...prev, [k]: v }));
  const custSales = modal.item ? sales.filter(s => s.customerId === modal.item.id) : [];
  const custLedger = modal.item ? ledger.filter(l => l.entityId === modal.item.id && l.entityType === "customer") : [];

  return (
    <div>
      <PH title="Customers" sub={`${customers.length} registered customers`} action={<Btn onClick={() => { setForm(BLANK); setModal({ type: "add" }); }}><Plus size={15} />Add Customer</Btn>} />
      <div className="relative mb-5 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone, email..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Customer</Th><Th>Phone</Th><Th>Email</Th><Th>Address</Th><Th right>Balance</Th><Th right>Total Purchases</Th><Th right>Actions</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={7}><Empty icon={Users} title="No customers found" desc="Add your first customer to get started." /></td></tr> : filtered.map(c => {
              const totalPurchased = sales.filter(s => s.customerId === c.id).reduce((a, s) => a + s.total, 0);
              return (
                <tr key={c.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                  <Td><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">{c.name[0]}</div><div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">Since {c.createdAt}</p></div></div></Td>
                  <Td>{c.phone}</Td>
                  <Td>{c.email}</Td>
                  <Td>{c.address}</Td>
                  <Td right mono><span className={c.balance < 0 ? "text-red-500 font-bold" : c.balance > 0 ? "text-emerald-600 font-bold" : "text-muted-foreground"}>{c.balance < 0 ? `-${cur(Math.abs(c.balance), settings.currency)}` : cur(c.balance, settings.currency)}</span></Td>
                  <Td right mono><span className="text-emerald-600 font-semibold">{cur(totalPurchased, settings.currency)}</span></Td>
                  <Td right><div className="flex gap-1 justify-end">
                    <button onClick={() => setModal({ type: "view", item: c })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Eye size={14} /></button>
                    <button onClick={() => { setForm({ name: c.name, phone: c.phone, email: c.email, address: c.address, openingBalance: c.openingBalance }); setModal({ type: "edit", item: c }); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => setModal({ type: "delete", item: c })} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal.type === "add" || modal.type === "edit"} onClose={() => setModal({ type: null })} title={modal.type === "add" ? "Add Customer" : "Edit Customer"} size="md">
        <div className="grid grid-cols-2 gap-4">
          <Inp label="Full Name *" value={form.name} onChange={e => fv("name", e.target.value)} placeholder="Customer name" className="col-span-2" />
          <Inp label="Phone *" value={form.phone} onChange={e => fv("phone", e.target.value)} placeholder="0300-0000000" />
          <Inp label="Email" value={form.email} onChange={e => fv("email", e.target.value)} placeholder="email@example.com" />
          <Inp label="Address" value={form.address} onChange={e => fv("address", e.target.value)} placeholder="City, Area" className="col-span-2" />
          {modal.type === "add" && <Inp label="Opening Balance" type="number" value={form.openingBalance} onChange={e => fv("openingBalance", parseFloat(e.target.value) || 0)} />}
        </div>
        <div className="flex gap-3 mt-6"><Btn variant="secondary" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Btn><Btn variant="primary" className="flex-1" onClick={save}><Check size={15} />{modal.type === "add" ? "Add Customer" : "Save"}</Btn></div>
      </Modal>

      <Modal isOpen={modal.type === "view"} onClose={() => setModal({ type: null })} title="Customer Details" size="xl">
        {modal.item && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-xl">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">{modal.item.name[0]}</div>
              <div className="flex-1"><h3 className="font-bold text-lg text-foreground">{modal.item.name}</h3><p className="text-sm text-muted-foreground">{modal.item.phone} · {modal.item.email}</p><p className="text-sm text-muted-foreground">{modal.item.address}</p></div>
              <div className="text-right"><p className="text-xs text-muted-foreground">Outstanding Balance</p><p className={`text-2xl font-bold font-mono ${modal.item.balance < 0 ? "text-red-500" : "text-emerald-600"}`}>{modal.item.balance < 0 ? `-${cur(Math.abs(modal.item.balance), settings.currency)}` : cur(modal.item.balance, settings.currency)}</p></div>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Purchase History ({custSales.length} invoices)</h4>
              {custSales.length === 0 ? <p className="text-sm text-muted-foreground">No purchases yet.</p> : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {custSales.map(s => (
                    <div key={s.id} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0 text-sm">
                      <div><p className="font-semibold text-primary">{s.invoiceNo}</p><p className="text-xs text-muted-foreground">{s.date} · {s.items.length} items</p></div>
                      <div className="text-right"><p className="font-mono font-bold">{cur(s.total, settings.currency)}</p><Badge label={s.paymentMethod} v={s.paymentMethod === "cash" ? "success" : "info"} /></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-3">Ledger</h4>
              {custLedger.length === 0 ? <p className="text-sm text-muted-foreground">No ledger entries yet.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm"><thead><tr className="border-b border-border"><Th>Date</Th><Th>Description</Th><Th right>Debit</Th><Th right>Credit</Th><Th right>Balance</Th></tr></thead>
                    <tbody>{custLedger.map(l => <tr key={l.id} className="border-b border-border/50 last:border-0"><Td>{l.date}</Td><Td>{l.description}</Td><Td right mono><span className="text-red-500">{cur(l.debit, settings.currency)}</span></Td><Td right mono><span className="text-emerald-600">{cur(l.credit, settings.currency)}</span></Td><Td right mono><span className={l.balance > 0 ? "text-red-500 font-bold" : "text-emerald-600 font-bold"}>{cur(Math.abs(l.balance), settings.currency)}</span></Td></tr>)}</tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Confirm isOpen={modal.type === "delete"} onClose={() => setModal({ type: null })} onConfirm={del} title="Delete Customer" message={`Delete "${modal.item?.name}"? Their purchase history will be preserved.`} />
    </div>
  );
}

// ── Suppliers Page ─────────────────────────────────────────────────────────

function SuppliersPage({ suppliers, setSuppliers, purchases, ledger, settings }: { suppliers: Supplier[]; setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>; purchases: Purchase[]; ledger: LedgerEntry[]; settings: AppSettings; }) {
  const BLANK = { name: "", phone: "", email: "", address: "", company: "" };
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ type: "add" | "edit" | "delete" | "view" | null; item?: Supplier }>({ type: null });
  const [form, setForm] = useState(BLANK);

  const filtered = suppliers.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.phone.includes(search));

  const save = () => {
    if (!form.name || !form.phone) { toast.error("Name and phone required!"); return; }
    if (modal.type === "add") { setSuppliers(prev => [{ ...form, id: genId(), balance: 0, createdAt: fmtDate(new Date()) }, ...prev]); toast.success("Supplier added!"); }
    else if (modal.item) { setSuppliers(prev => prev.map(s => s.id === modal.item!.id ? { ...s, ...form } : s)); toast.success("Supplier updated!"); }
    setModal({ type: null });
  };
  const del = () => { if (modal.item) { setSuppliers(prev => prev.filter(s => s.id !== modal.item!.id)); toast.success("Supplier deleted!"); } };
  const supPurchases = modal.item ? purchases.filter(p => p.supplierId === modal.item.id) : [];
  const supLedger = modal.item ? ledger.filter(l => l.entityId === modal.item.id && l.entityType === "supplier") : [];

  return (
    <div>
      <PH title="Suppliers" sub={`${suppliers.length} registered suppliers`} action={<Btn onClick={() => { setForm(BLANK); setModal({ type: "add" }); }}><Plus size={15} />Add Supplier</Btn>} />
      <div className="relative mb-5 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search suppliers..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Supplier</Th><Th>Company</Th><Th>Phone</Th><Th>Address</Th><Th right>Balance Due</Th><Th right>Total Purchased</Th><Th right>Actions</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={7}><Empty icon={Truck} title="No suppliers found" desc="Add your first supplier." /></td></tr> : filtered.map(s => {
              const totalPurchased = purchases.filter(p => p.supplierId === s.id).reduce((a, p) => a + p.total, 0);
              return (
                <tr key={s.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                  <Td><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 font-bold text-sm shrink-0">{s.name[0]}</div><div><p className="font-semibold">{s.name}</p><p className="text-xs text-muted-foreground">Since {s.createdAt}</p></div></div></Td>
                  <Td>{s.company}</Td><Td>{s.phone}</Td><Td>{s.address}</Td>
                  <Td right mono><span className={s.balance > 0 ? "text-red-500 font-bold" : "text-emerald-600 font-bold"}>{cur(s.balance, settings.currency)}</span></Td>
                  <Td right mono><span className="text-blue-600 font-semibold">{cur(totalPurchased, settings.currency)}</span></Td>
                  <Td right><div className="flex gap-1 justify-end">
                    <button onClick={() => setModal({ type: "view", item: s })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Eye size={14} /></button>
                    <button onClick={() => { setForm({ name: s.name, phone: s.phone, email: s.email, address: s.address, company: s.company }); setModal({ type: "edit", item: s }); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => setModal({ type: "delete", item: s })} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                  </div></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal.type === "add" || modal.type === "edit"} onClose={() => setModal({ type: null })} title={modal.type === "add" ? "Add Supplier" : "Edit Supplier"} size="md">
        <div className="grid grid-cols-2 gap-4">
          <Inp label="Contact Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Contact person name" className="col-span-2" />
          <Inp label="Company Name" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} placeholder="Company Pvt. Ltd." className="col-span-2" />
          <Inp label="Phone *" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="0321-0000000" />
          <Inp label="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="supplier@company.com" />
          <Inp label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="City, Area" className="col-span-2" />
        </div>
        <div className="flex gap-3 mt-6"><Btn variant="secondary" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Btn><Btn variant="primary" className="flex-1" onClick={save}><Check size={15} />{modal.type === "add" ? "Add Supplier" : "Save"}</Btn></div>
      </Modal>

      <Modal isOpen={modal.type === "view"} onClose={() => setModal({ type: null })} title="Supplier Details" size="xl">
        {modal.item && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-xl">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 font-bold text-xl">{modal.item.name[0]}</div>
              <div className="flex-1"><h3 className="font-bold text-lg">{modal.item.name}</h3><p className="text-sm text-muted-foreground">{modal.item.company}</p><p className="text-sm text-muted-foreground">{modal.item.phone} · {modal.item.email}</p></div>
              <div className="text-right"><p className="text-xs text-muted-foreground">Balance Due</p><p className={`text-2xl font-bold font-mono ${modal.item.balance > 0 ? "text-red-500" : "text-emerald-600"}`}>{cur(modal.item.balance, settings.currency)}</p></div>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Purchase History ({supPurchases.length})</h4>
              {supPurchases.length === 0 ? <p className="text-sm text-muted-foreground">No purchases yet.</p> : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {supPurchases.map(p => (
                    <div key={p.id} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0 text-sm">
                      <div><p className="font-semibold text-primary">{p.invoiceNo}</p><p className="text-xs text-muted-foreground">{p.date} · {p.items.length} items</p></div>
                      <div className="text-right"><p className="font-mono font-bold">{cur(p.total, settings.currency)}</p><p className="text-xs text-muted-foreground">Paid: {cur(p.paid, settings.currency)}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="font-semibold mb-3">Supplier Ledger</h4>
              {supLedger.length === 0 ? <p className="text-sm text-muted-foreground">No ledger entries yet.</p> : (
                <table className="w-full text-sm"><thead><tr className="border-b border-border"><Th>Date</Th><Th>Description</Th><Th right>Debit</Th><Th right>Credit</Th><Th right>Balance</Th></tr></thead>
                  <tbody>{supLedger.map(l => <tr key={l.id} className="border-b border-border/50 last:border-0"><Td>{l.date}</Td><Td>{l.description}</Td><Td right mono><span className="text-red-500">{cur(l.debit, settings.currency)}</span></Td><Td right mono><span className="text-emerald-600">{cur(l.credit, settings.currency)}</span></Td><Td right mono><span className="font-bold">{cur(l.balance, settings.currency)}</span></Td></tr>)}</tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Confirm isOpen={modal.type === "delete"} onClose={() => setModal({ type: null })} onConfirm={del} title="Delete Supplier" message={`Delete "${modal.item?.name}"?`} />
    </div>
  );
}

// ── Purchases Page ─────────────────────────────────────────────────────────

function PurchasesPage({ products, suppliers, purchases, setPurchases, setProducts, setSuppliers, setLedger, settings }: {
  products: Product[]; suppliers: Supplier[]; purchases: Purchase[];
  setPurchases: React.Dispatch<React.SetStateAction<Purchase[]>>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  setLedger: React.Dispatch<React.SetStateAction<LedgerEntry[]>>;
  settings: AppSettings;
}) {
  const [view, setView] = useState<"list" | "new">("list");
  const [search, setSearch] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paid, setPaid] = useState("");
  const [items, setItems] = useState<{ productId: string; name: string; qty: number; price: number; total: number }[]>([]);
  const [selProduct, setSelProduct] = useState("");
  const [selQty, setSelQty] = useState(1);
  const [selPrice, setSelPrice] = useState(0);
  const [viewModal, setViewModal] = useState<Purchase | null>(null);

  const filtered = purchases.filter(p => !search || p.invoiceNo.toLowerCase().includes(search.toLowerCase()) || p.supplierName.toLowerCase().includes(search.toLowerCase()));
  const subtotal = items.reduce((a, i) => a + i.total, 0);
  const discAmt = Math.round(subtotal * discount / 100);
  const taxAmt = Math.round((subtotal - discAmt) * tax / 100);
  const total = subtotal - discAmt + taxAmt;
  const paidAmt = parseFloat(paid) || 0;

  const addItem = () => {
    if (!selProduct || selQty <= 0 || selPrice <= 0) { toast.error("Select product, quantity and price!"); return; }
    const p = products.find(pr => pr.id === selProduct);
    if (!p) return;
    if (items.find(i => i.productId === selProduct)) { toast.error("Product already added. Edit quantity instead."); return; }
    setItems(prev => [...prev, { productId: selProduct, name: p.name, qty: selQty, price: selPrice, total: selQty * selPrice }]);
    setSelProduct(""); setSelQty(1); setSelPrice(0);
  };

  const completePurchase = () => {
    if (!supplierId) { toast.error("Select a supplier!"); return; }
    if (items.length === 0) { toast.error("Add at least one product!"); return; }
    const supplier = suppliers.find(s => s.id === supplierId)!;
    const purchase: Purchase = {
      id: genId(),
      invoiceNo: `PUR-${String(purchases.length + 1).padStart(4, "0")}`,
      date: fmtDate(new Date()),
      supplierId, supplierName: supplier.name,
      items: [...items], subtotal, discountAmt: discAmt, taxAmt, total, paid: paidAmt,
    };
    setPurchases(prev => [purchase, ...prev]);
    setProducts(prev => prev.map(p => {
      const item = items.find(i => i.productId === p.id);
      return item ? { ...p, stock: p.stock + item.qty } : p;
    }));
    const outstanding = total - paidAmt;
    setSuppliers(prev => prev.map(s => s.id === supplierId ? { ...s, balance: s.balance + outstanding } : s));
    setLedger(prev => [{ id: genId(), date: fmtDate(new Date()), description: `Purchase Invoice ${purchase.invoiceNo}`, debit: total, credit: paidAmt, balance: (supplier.balance || 0) + outstanding, entityId: supplierId, entityType: "supplier" }, ...prev]);
    toast.success(`Purchase recorded! ${purchase.invoiceNo}`);
    setView("list"); setSupplierId(""); setItems([]); setDiscount(0); setTax(0); setPaid(""); setSelProduct(""); setSelQty(1); setSelPrice(0);
  };

  if (view === "new") return (
    <div>
      <PH title="New Purchase" sub="Record a new stock purchase" action={<Btn variant="secondary" onClick={() => setView("list")}><ChevronRight size={15} className="rotate-180" />Back to List</Btn>} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4">Supplier & Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <Sel label="Supplier *" value={supplierId} onChange={e => setSupplierId(e.target.value)} className="col-span-2">
                <option value="">Select supplier...</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} — {s.company}</option>)}
              </Sel>
              <Inp label="Discount %" type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} min={0} max={100} />
              <Inp label="Tax %" type="number" value={tax} onChange={e => setTax(parseFloat(e.target.value) || 0)} min={0} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4">Add Products</h3>
            <div className="grid grid-cols-12 gap-2 mb-3">
              <div className="col-span-5">
                <Sel value={selProduct} onChange={e => { setSelProduct(e.target.value); const p = products.find(pr => pr.id === e.target.value); if (p) setSelPrice(p.purchasePrice); }}>
                  <option value="">Select product...</option>
                  {products.filter(p => p.status === "active").map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                </Sel>
              </div>
              <div className="col-span-2"><Inp type="number" value={selQty} onChange={e => setSelQty(parseInt(e.target.value) || 1)} min={1} placeholder="Qty" /></div>
              <div className="col-span-3"><Inp type="number" value={selPrice} onChange={e => setSelPrice(parseFloat(e.target.value) || 0)} placeholder={`Price (${settings.currency})`} /></div>
              <div className="col-span-2"><Btn onClick={addItem} className="w-full h-full"><Plus size={15} />Add</Btn></div>
            </div>
            {items.length === 0 ? <p className="text-sm text-muted-foreground text-center py-4">No items added yet.</p> : (
              <table className="w-full text-sm"><thead><tr className="border-b border-border"><Th>Product</Th><Th right>Qty</Th><Th right>Price</Th><Th right>Total</Th><Th right></Th></tr></thead>
                <tbody>{items.map((item, i) => (
                  <tr key={i} className="border-b border-border/50 last:border-0">
                    <Td>{item.name}</Td><Td right mono>{item.qty}</Td><Td right mono>{cur(item.price, settings.currency)}</Td><Td right mono><span className="font-bold">{cur(item.total, settings.currency)}</span></Td>
                    <Td right><button onClick={() => setItems(prev => prev.filter((_, j) => j !== i))} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 text-red-400 transition-colors"><X size={14} /></button></Td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 h-fit space-y-3">
          <h3 className="font-semibold">Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">{cur(subtotal, settings.currency)}</span></div>
            {discAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span className="font-mono">-{cur(discAmt, settings.currency)}</span></div>}
            {taxAmt > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="font-mono">+{cur(taxAmt, settings.currency)}</span></div>}
            <div className="flex justify-between font-bold text-base pt-2 border-t border-border"><span>Total</span><span className="font-mono text-primary">{cur(total, settings.currency)}</span></div>
          </div>
          <Inp label={`Amount Paid (${settings.currency})`} type="number" value={paid} onChange={e => setPaid(e.target.value)} placeholder="Enter paid amount..." />
          {paidAmt < total && paidAmt > 0 && <p className="text-xs text-amber-600 font-medium">Balance due: {cur(total - paidAmt, settings.currency)}</p>}
          <Btn variant="primary" className="w-full" onClick={completePurchase}><Check size={15} />Complete Purchase</Btn>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PH title="Purchases" sub={`${purchases.length} purchase records`} action={<Btn onClick={() => setView("new")}><Plus size={15} />New Purchase</Btn>} />
      <div className="relative mb-5 max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search purchases..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Invoice</Th><Th>Supplier</Th><Th>Date</Th><Th right>Items</Th><Th right>Total</Th><Th right>Paid</Th><Th right>Balance</Th><Th right>Actions</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={8}><Empty icon={ShoppingBag} title="No purchases yet" desc="Record your first purchase." /></td></tr> : filtered.map(p => (
              <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <Td><span className="font-semibold text-primary">{p.invoiceNo}</span></Td>
                <Td>{p.supplierName}</Td><Td>{p.date}</Td>
                <Td right><span className="font-mono">{p.items.length}</span></Td>
                <Td right mono><span className="font-bold">{cur(p.total, settings.currency)}</span></Td>
                <Td right mono><span className="text-emerald-600">{cur(p.paid, settings.currency)}</span></Td>
                <Td right mono><span className={p.total - p.paid > 0 ? "text-red-500 font-bold" : "text-emerald-600"}>{cur(p.total - p.paid, settings.currency)}</span></Td>
                <Td right><button onClick={() => setViewModal(p)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Eye size={14} /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Purchase Invoice" size="lg">
        {viewModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground text-xs">Invoice</p><p className="font-bold text-primary">{viewModal.invoiceNo}</p></div>
              <div className="text-right"><p className="text-muted-foreground text-xs">Date</p><p className="font-semibold">{viewModal.date}</p></div>
              <div><p className="text-muted-foreground text-xs">Supplier</p><p className="font-semibold">{viewModal.supplierName}</p></div>
            </div>
            <table className="w-full text-sm"><thead><tr className="border-b border-border"><Th>Product</Th><Th right>Qty</Th><Th right>Price</Th><Th right>Total</Th></tr></thead>
              <tbody>{viewModal.items.map((item, i) => <tr key={i} className="border-b border-border/50 last:border-0"><Td>{item.name}</Td><Td right mono>{item.qty}</Td><Td right mono>{cur(item.price, settings.currency)}</Td><Td right mono><span className="font-bold">{cur(item.total, settings.currency)}</span></Td></tr>)}</tbody>
            </table>
            <div className="bg-muted/30 rounded-xl p-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="font-mono">{cur(viewModal.subtotal, settings.currency)}</span></div>
              {viewModal.discountAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span className="font-mono">-{cur(viewModal.discountAmt, settings.currency)}</span></div>}
              <div className="flex justify-between font-bold text-base pt-1 border-t border-border"><span>Total</span><span className="font-mono text-primary">{cur(viewModal.total, settings.currency)}</span></div>
              <div className="flex justify-between text-emerald-600"><span>Paid</span><span className="font-mono">{cur(viewModal.paid, settings.currency)}</span></div>
              <div className="flex justify-between text-red-500 font-semibold"><span>Balance</span><span className="font-mono">{cur(viewModal.total - viewModal.paid, settings.currency)}</span></div>
            </div>
            <Btn variant="primary" className="w-full" onClick={() => { toast.success("Purchase invoice sent to printer!"); window.print(); }}><Printer size={15} />Print Invoice</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Sales History Page ─────────────────────────────────────────────────────

function SalesHistoryPage({ sales, settings }: { sales: Sale[]; settings: AppSettings; }) {
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [viewModal, setViewModal] = useState<Sale | null>(null);

  const filtered = useMemo(() => sales.filter(s =>
    (!search || s.invoiceNo.toLowerCase().includes(search.toLowerCase()) || s.customerName.toLowerCase().includes(search.toLowerCase())) &&
    (methodFilter === "all" || s.paymentMethod === methodFilter) &&
    (!dateFrom || s.date >= dateFrom) &&
    (!dateTo || s.date <= dateTo)
  ), [sales, search, methodFilter, dateFrom, dateTo]);

  const totalRevenue = filtered.reduce((a, s) => a + s.total, 0);
  const totalDiscount = filtered.reduce((a, s) => a + s.discountAmt, 0);

  return (
    <div>
      <PH title="Sales History" sub={`${sales.length} total invoices`} />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by invoice or customer..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All Methods</option><option value="cash">Cash</option><option value="card">Card</option>
        </select>
        {(dateFrom || dateTo || methodFilter !== "all" || search) && <button onClick={() => { setSearch(""); setDateFrom(""); setDateTo(""); setMethodFilter("all"); }} className="px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground border border-border rounded-xl hover:bg-muted transition-colors">Clear</button>}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide">Filtered Revenue</p><p className="text-xl font-bold font-mono text-primary">{cur(totalRevenue, settings.currency)}</p></div>
        <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide">Total Discounts</p><p className="text-xl font-bold font-mono text-emerald-600">{cur(totalDiscount, settings.currency)}</p></div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Invoice</Th><Th>Customer</Th><Th>Date</Th><Th right>Items</Th><Th right>Subtotal</Th><Th right>Discount</Th><Th right>Total</Th><Th>Method</Th><Th right>Actions</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={9}><Empty icon={Receipt} title="No sales found" desc="Try adjusting your filters." /></td></tr> : filtered.map(s => (
              <tr key={s.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <Td><span className="font-semibold text-primary">{s.invoiceNo}</span></Td>
                <Td>{s.customerName}</Td><Td>{s.date}</Td>
                <Td right mono>{s.items.length}</Td>
                <Td right mono>{cur(s.subtotal, settings.currency)}</Td>
                <Td right mono><span className="text-emerald-600">{cur(s.discountAmt, settings.currency)}</span></Td>
                <Td right mono><span className="font-bold">{cur(s.total, settings.currency)}</span></Td>
                <Td><Badge label={s.paymentMethod} v={s.paymentMethod === "cash" ? "success" : "info"} /></Td>
                <Td right><div className="flex gap-1 justify-end">
                  <button onClick={() => setViewModal(s)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Eye size={14} /></button>
                  <button onClick={() => { toast.success("Invoice sent to printer!"); window.print(); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Printer size={14} /></button>
                </div></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Invoice Details" size="md">
        {viewModal && (
          <div className="space-y-4">
            <div className="text-center pb-4 border-b border-border">
              <h2 className="font-bold text-lg">{settings.companyName}</h2>
              <p className="text-xs text-muted-foreground">{settings.address} · {settings.phone}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-muted-foreground">Invoice</p><p className="font-bold text-primary">{viewModal.invoiceNo}</p></div>
              <div className="text-right"><p className="text-xs text-muted-foreground">Date</p><p className="font-semibold">{viewModal.date}</p></div>
              <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-semibold">{viewModal.customerName}</p></div>
              <div className="text-right"><p className="text-xs text-muted-foreground">Payment</p><Badge label={viewModal.paymentMethod} v={viewModal.paymentMethod === "cash" ? "success" : "info"} /></div>
            </div>
            <table className="w-full text-sm"><thead><tr className="border-b border-border"><Th>Item</Th><Th right>Qty</Th><Th right>Price</Th><Th right>Total</Th></tr></thead>
              <tbody>{viewModal.items.map((item, i) => <tr key={i} className="border-b border-border/50 last:border-0"><Td><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.sku}</p></Td><Td right mono>{item.qty}</Td><Td right mono>{cur(item.price, settings.currency)}</Td><Td right mono><span className="font-bold">{cur(item.total, settings.currency)}</span></Td></tr>)}</tbody>
            </table>
            <div className="bg-muted/30 rounded-xl p-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="font-mono">{cur(viewModal.subtotal, settings.currency)}</span></div>
              {viewModal.discountAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span className="font-mono">-{cur(viewModal.discountAmt, settings.currency)}</span></div>}
              {viewModal.taxAmt > 0 && <div className="flex justify-between text-muted-foreground"><span>Tax</span><span className="font-mono">+{cur(viewModal.taxAmt, settings.currency)}</span></div>}
              <div className="flex justify-between font-bold text-base pt-1 border-t border-border"><span>Total</span><span className="font-mono text-primary">{cur(viewModal.total, settings.currency)}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Paid</span><span className="font-mono">{cur(viewModal.paid, settings.currency)}</span></div>
              {viewModal.change > 0 && <div className="flex justify-between text-emerald-600"><span>Change</span><span className="font-mono">{cur(viewModal.change, settings.currency)}</span></div>}
            </div>
            <p className="text-center text-xs text-muted-foreground border-t border-border pt-3">{settings.receiptFooter}</p>
            <Btn variant="primary" className="w-full" onClick={() => { toast.success("Sent to printer!"); window.print(); }}><Printer size={15} />Print Invoice</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Inventory Page ─────────────────────────────────────────────────────────

function InventoryPage({ products, categories, settings }: { products: Product[]; categories: Category[]; settings: AppSettings; }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");

  const filtered = useMemo(() => products.filter(p =>
    (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())) &&
    (catFilter === "all" || p.categoryId === catFilter) &&
    (filter === "all" || (filter === "low" && p.stock <= p.minStock && p.stock > 0) || (filter === "out" && p.stock === 0) || (filter === "ok" && p.stock > p.minStock))
  ), [products, search, filter, catFilter]);

  const totalValue = filtered.reduce((a, p) => a + p.purchasePrice * p.stock, 0);
  const lowCount = products.filter(p => p.stock <= p.minStock && p.stock > 0).length;
  const outCount = products.filter(p => p.stock === 0).length;

  return (
    <div>
      <PH title="Inventory" sub="Current stock levels and values" />
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide">Inventory Value</p><p className="text-xl font-bold font-mono text-primary">{cur(totalValue, settings.currency)}</p></div>
        <div className="bg-card border border-border rounded-xl p-4 border-amber-200 dark:border-amber-900"><p className="text-xs text-amber-600 uppercase tracking-wide font-medium">Low Stock Items</p><p className="text-xl font-bold text-amber-600">{lowCount}</p></div>
        <div className="bg-card border border-border rounded-xl p-4 border-red-200 dark:border-red-900"><p className="text-xs text-red-500 uppercase tracking-wide font-medium">Out of Stock</p><p className="text-xl font-bold text-red-500">{outCount}</p></div>
      </div>
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none">
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="flex rounded-xl overflow-hidden border border-border">
          {[["all", "All"], ["ok", "In Stock"], ["low", "Low Stock"], ["out", "Out of Stock"]].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} className={`px-4 py-2.5 text-xs font-semibold transition-colors ${filter === v ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Product</Th><Th>Category</Th><Th>Brand</Th><Th right>Purchase Price</Th><Th right>Selling Price</Th><Th right>Current Stock</Th><Th right>Min Stock</Th><Th right>Stock Value</Th><Th>Status</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={9}><Empty icon={Layers} title="No products found" desc="Try adjusting your filters." /></td></tr> : filtered.map(p => {
              const stockStatus = p.stock === 0 ? "out" : p.stock <= p.minStock ? "low" : "ok";
              return (
                <tr key={p.id} className={`border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors ${stockStatus === "low" ? "bg-amber-50/50 dark:bg-amber-950/10" : stockStatus === "out" ? "bg-red-50/50 dark:bg-red-950/10" : ""}`}>
                  <Td><div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku}</p></div></Td>
                  <Td>{categories.find(c => c.id === p.categoryId)?.name}</Td>
                  <Td>{p.brand}</Td>
                  <Td right mono>{cur(p.purchasePrice, settings.currency)}</Td>
                  <Td right mono><span className="text-primary font-semibold">{cur(p.sellingPrice, settings.currency)}</span></Td>
                  <Td right><span className={`font-mono font-bold text-base ${stockStatus === "out" ? "text-red-500" : stockStatus === "low" ? "text-amber-600" : "text-foreground"}`}>{p.stock}</span></Td>
                  <Td right mono>{p.minStock}</Td>
                  <Td right mono><span className="text-blue-600 font-semibold">{cur(p.purchasePrice * p.stock, settings.currency)}</span></Td>
                  <Td><Badge label={stockStatus === "out" ? "Out of Stock" : stockStatus === "low" ? "Low Stock" : "In Stock"} v={stockStatus === "out" ? "danger" : stockStatus === "low" ? "warning" : "success"} /></Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Customer Ledger Page ───────────────────────────────────────────────────

function CustomerLedgerPage({ customers, ledger, settings }: { customers: Customer[]; ledger: LedgerEntry[]; settings: AppSettings; }) {
  const [custId, setCustId] = useState(customers[0]?.id || "");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const customer = customers.find(c => c.id === custId);
  const entries = ledger.filter(l => l.entityType === "customer" && l.entityId === custId && (!dateFrom || l.date >= dateFrom) && (!dateTo || l.date <= dateTo));
  const totalDebit = entries.reduce((a, l) => a + l.debit, 0);
  const totalCredit = entries.reduce((a, l) => a + l.credit, 0);

  return (
    <div>
      <PH title="Customer Ledger" sub="Automatic ledger updated after every sale" />
      <div className="flex flex-wrap gap-3 mb-5">
        <select value={custId} onChange={e => setCustId(e.target.value)} className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
        <Btn variant="secondary" onClick={() => { toast.success("Ledger exported!"); }} sz="md"><Download size={15} />Export</Btn>
      </div>

      {customer && (
        <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl mb-5">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">{customer.name[0]}</div>
          <div className="flex-1"><p className="font-bold text-foreground">{customer.name}</p><p className="text-sm text-muted-foreground">{customer.phone} · {customer.address}</p></div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div><p className="text-xs text-muted-foreground">Total Debit</p><p className="font-mono font-bold text-red-500">{cur(totalDebit, settings.currency)}</p></div>
            <div><p className="text-xs text-muted-foreground">Total Credit</p><p className="font-mono font-bold text-emerald-600">{cur(totalCredit, settings.currency)}</p></div>
            <div><p className="text-xs text-muted-foreground">Balance</p><p className={`font-mono font-bold ${customer.balance < 0 ? "text-red-500" : "text-emerald-600"}`}>{cur(Math.abs(customer.balance), settings.currency)}</p></div>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Date</Th><Th>Description</Th><Th right>Debit (Sale)</Th><Th right>Credit (Paid)</Th><Th right>Balance</Th></tr></thead>
          <tbody>
            {entries.length === 0 ? <tr><td colSpan={5}><Empty icon={BookOpen} title="No ledger entries" desc="Sales for this customer will appear here." /></td></tr> : entries.map(l => (
              <tr key={l.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <Td>{l.date}</Td><Td><span className="font-medium">{l.description}</span></Td>
                <Td right mono><span className="text-red-500 font-semibold">{cur(l.debit, settings.currency)}</span></Td>
                <Td right mono><span className="text-emerald-600 font-semibold">{cur(l.credit, settings.currency)}</span></Td>
                <Td right mono><span className={`font-bold ${l.balance > 0 ? "text-red-500" : "text-emerald-600"}`}>{cur(Math.abs(l.balance), settings.currency)}</span></Td>
              </tr>
            ))}
          </tbody>
          {entries.length > 0 && (
            <tfoot className="bg-muted/40 border-t border-border">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-sm font-bold">Total</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-red-500">{cur(totalDebit, settings.currency)}</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-emerald-600">{cur(totalCredit, settings.currency)}</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-primary">{cur(totalDebit - totalCredit, settings.currency)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

// ── Supplier Ledger Page ───────────────────────────────────────────────────

function SupplierLedgerPage({ suppliers, ledger, settings }: { suppliers: Supplier[]; ledger: LedgerEntry[]; settings: AppSettings; }) {
  const [supId, setSupId] = useState(suppliers[0]?.id || "");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const supplier = suppliers.find(s => s.id === supId);
  const entries = ledger.filter(l => l.entityType === "supplier" && l.entityId === supId && (!dateFrom || l.date >= dateFrom) && (!dateTo || l.date <= dateTo));
  const totalDebit = entries.reduce((a, l) => a + l.debit, 0);
  const totalCredit = entries.reduce((a, l) => a + l.credit, 0);

  return (
    <div>
      <PH title="Supplier Ledger" sub="Automatic ledger updated after every purchase" />
      <div className="flex flex-wrap gap-3 mb-5">
        <select value={supId} onChange={e => setSupId(e.target.value)} className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} — {s.company}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
        <Btn variant="secondary" onClick={() => toast.success("Ledger exported!")} sz="md"><Download size={15} />Export</Btn>
      </div>

      {supplier && (
        <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl mb-5">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 font-bold text-lg">{supplier.name[0]}</div>
          <div className="flex-1"><p className="font-bold text-foreground">{supplier.name}</p><p className="text-sm text-muted-foreground">{supplier.company} · {supplier.phone}</p></div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div><p className="text-xs text-muted-foreground">Total Purchased</p><p className="font-mono font-bold text-blue-600">{cur(totalDebit, settings.currency)}</p></div>
            <div><p className="text-xs text-muted-foreground">Total Paid</p><p className="font-mono font-bold text-emerald-600">{cur(totalCredit, settings.currency)}</p></div>
            <div><p className="text-xs text-muted-foreground">Balance Due</p><p className={`font-mono font-bold ${supplier.balance > 0 ? "text-red-500" : "text-emerald-600"}`}>{cur(supplier.balance, settings.currency)}</p></div>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Date</Th><Th>Description</Th><Th right>Debit (Purchase)</Th><Th right>Credit (Paid)</Th><Th right>Balance</Th></tr></thead>
          <tbody>
            {entries.length === 0 ? <tr><td colSpan={5}><Empty icon={FileText} title="No entries found" desc="Purchase records for this supplier will appear here." /></td></tr> : entries.map(l => (
              <tr key={l.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <Td>{l.date}</Td><Td><span className="font-medium">{l.description}</span></Td>
                <Td right mono><span className="text-blue-600 font-semibold">{cur(l.debit, settings.currency)}</span></Td>
                <Td right mono><span className="text-emerald-600 font-semibold">{cur(l.credit, settings.currency)}</span></Td>
                <Td right mono><span className="font-bold">{cur(l.balance, settings.currency)}</span></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Expenses Page ──────────────────────────────────────────────────────────

function ExpensesPage({ expenses, setExpenses, settings }: { expenses: Expense[]; setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>; settings: AppSettings; }) {
  const BLANK = { date: fmtDate(new Date()), category: "Rent", description: "", amount: 0 };
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [modal, setModal] = useState<{ type: "add" | "edit" | "delete" | null; item?: Expense }>({ type: null });
  const [form, setForm] = useState(BLANK);

  const filtered = useMemo(() => expenses.filter(e =>
    (!search || e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase())) &&
    (catFilter === "all" || e.category === catFilter)
  ), [expenses, search, catFilter]);

  const totalExpenses = filtered.reduce((a, e) => a + e.amount, 0);
  const expByCategory = EXPENSE_CATS.map(cat => ({ name: cat, value: expenses.filter(e => e.category === cat).reduce((a, e) => a + e.amount, 0) })).filter(x => x.value > 0);
  const catColors = ["#4F46E5", "#7C3AED", "#0891B2", "#059669", "#D97706", "#EF4444"];

  const save = () => {
    if (!form.description || form.amount <= 0) { toast.error("Description and amount required!"); return; }
    if (modal.type === "add") { setExpenses(prev => [{ ...form, id: genId() }, ...prev]); toast.success("Expense added!"); }
    else if (modal.item) { setExpenses(prev => prev.map(e => e.id === modal.item!.id ? { ...modal.item!, ...form } : e)); toast.success("Expense updated!"); }
    setModal({ type: null });
  };
  const del = () => { if (modal.item) { setExpenses(prev => prev.filter(e => e.id !== modal.item!.id)); toast.success("Expense deleted!"); } };

  return (
    <div>
      <PH title="Expenses" sub={`${expenses.length} expense records`} action={<Btn onClick={() => { setForm(BLANK); setModal({ type: "add" }); }}><Plus size={15} />Add Expense</Btn>} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide">Total Expenses</p><p className="text-xl font-bold font-mono text-red-500">{cur(totalExpenses, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase tracking-wide">This Month</p><p className="text-xl font-bold font-mono text-amber-600">{cur(expenses.reduce((a, e) => a + e.amount, 0), settings.currency)}</p></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <h3 className="font-semibold mb-3 text-sm">By Category</h3>
          <ResponsiveContainer width="100%" height={130}>
            <RPieChart>
              <Pie data={expByCategory} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                {expByCategory.map((_, i) => <Cell key={i} fill={catColors[i % catColors.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [cur(v, settings.currency), ""]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 11 }} />
            </RPieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expenses..." className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none">
          <option value="all">All Categories</option>
          {EXPENSE_CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/40 border-b border-border"><tr><Th>Date</Th><Th>Category</Th><Th>Description</Th><Th right>Amount</Th><Th right>Actions</Th></tr></thead>
          <tbody>
            {filtered.length === 0 ? <tr><td colSpan={5}><Empty icon={Wallet} title="No expenses found" desc="Add your first expense." /></td></tr> : filtered.map(e => (
              <tr key={e.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                <Td>{e.date}</Td>
                <Td><Badge label={e.category} v={e.category === "Rent" ? "purple" : e.category === "Salary" ? "info" : e.category === "Electricity" ? "warning" : "neutral"} /></Td>
                <Td>{e.description}</Td>
                <Td right mono><span className="font-bold text-red-500">{cur(e.amount, settings.currency)}</span></Td>
                <Td right><div className="flex gap-1 justify-end">
                  <button onClick={() => { setForm({ date: e.date, category: e.category, description: e.description, amount: e.amount }); setModal({ type: "edit", item: e }); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => setModal({ type: "delete", item: e })} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                </div></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal.type === "add" || modal.type === "edit"} onClose={() => setModal({ type: null })} title={modal.type === "add" ? "Add Expense" : "Edit Expense"} size="sm">
        <div className="space-y-4">
          <Inp label="Date *" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          <Sel label="Category *" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            {EXPENSE_CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </Sel>
          <Inp label="Description *" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What was this expense for?" />
          <Inp label={`Amount (${settings.currency}) *`} type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} />
        </div>
        <div className="flex gap-3 mt-6"><Btn variant="secondary" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Btn><Btn variant="primary" className="flex-1" onClick={save}><Check size={15} />{modal.type === "add" ? "Add Expense" : "Save"}</Btn></div>
      </Modal>
      <Confirm isOpen={modal.type === "delete"} onClose={() => setModal({ type: null })} onConfirm={del} title="Delete Expense" message={`Delete "${modal.item?.description}"?`} />
    </div>
  );
}

// ── Reports Page ───────────────────────────────────────────────────────────

function ReportsPage({ sales, purchases, expenses, products, settings }: { sales: Sale[]; purchases: Purchase[]; expenses: Expense[]; products: Product[]; settings: AppSettings; }) {
  const [tab, setTab] = useState<"sales" | "purchases" | "expenses" | "profit" | "inventory">("sales");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtSales = sales.filter(s => (!dateFrom || s.date >= dateFrom) && (!dateTo || s.date <= dateTo));
  const filtPurchases = purchases.filter(p => (!dateFrom || p.date >= dateFrom) && (!dateTo || p.date <= dateTo));
  const filtExpenses = expenses.filter(e => (!dateFrom || e.date >= dateFrom) && (!dateTo || e.date <= dateTo));

  const reportCatColors = ["#4F46E5", "#7C3AED", "#0891B2", "#059669", "#D97706", "#EF4444"];
  const totalSalesRev = filtSales.reduce((a, s) => a + s.total, 0);
  const totalPurchCost = filtPurchases.reduce((a, p) => a + p.total, 0);
  const totalExpCost = filtExpenses.reduce((a, e) => a + e.amount, 0);
  const grossProfit = filtSales.reduce((sum, sale) => {
    return sum + sale.items.reduce((s, item) => {
      const p = products.find(pr => pr.id === item.productId);
      return p ? s + (p.sellingPrice - p.purchasePrice) * item.qty : s;
    }, 0) - sale.discountAmt;
  }, 0);
  const netProfit = grossProfit - totalExpCost;

  const dateFilters = (
    <div className="flex gap-3 mb-5">
      <div className="flex items-center gap-2 flex-1">
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
        <span className="text-muted-foreground text-sm">to</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="flex-1 px-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none" />
      </div>
      {(dateFrom || dateTo) && <button onClick={() => { setDateFrom(""); setDateTo(""); }} className="px-3 py-2.5 text-sm border border-border rounded-xl hover:bg-muted text-muted-foreground transition-colors">Clear</button>}
      <Btn variant="secondary" onClick={() => toast.success("Report exported to PDF!")} sz="md"><Download size={15} />Export PDF</Btn>
      <Btn variant="secondary" onClick={() => toast.success("Report exported to Excel!")} sz="md"><Download size={15} />Export Excel</Btn>
    </div>
  );

  const tabs = [["sales", "Sales Report"], ["purchases", "Purchase Report"], ["expenses", "Expense Report"], ["profit", "Profit Report"], ["inventory", "Inventory Report"]];

  return (
    <div>
      <PH title="Reports" sub="Business analytics and financial reports" />
      <div className="flex gap-1.5 mb-5 bg-muted/40 rounded-xl p-1 overflow-x-auto">
        {tabs.map(([id, label]) => <button key={id} onClick={() => setTab(id as "sales")} className={`shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{label}</button>)}
      </div>

      {tab === "sales" && (
        <div>
          {dateFilters}
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Invoices</p><p className="text-2xl font-bold text-primary">{filtSales.length}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Revenue</p><p className="text-2xl font-bold font-mono text-foreground">{cur(totalSalesRev, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Avg. Invoice Value</p><p className="text-2xl font-bold font-mono text-foreground">{filtSales.length ? cur(totalSalesRev / filtSales.length, settings.currency) : cur(0, settings.currency)}</p></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5 mb-4">
            <h3 className="font-semibold mb-4">Monthly Sales Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: number) => [cur(v, settings.currency), ""]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="sales" name="Sales" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full"><thead className="bg-muted/40 border-b border-border"><tr><Th>Invoice</Th><Th>Customer</Th><Th>Date</Th><Th>Method</Th><Th right>Total</Th></tr></thead>
              <tbody>{filtSales.length === 0 ? <tr><td colSpan={5}><Empty icon={BarChart3} title="No sales in range" desc="Adjust your date filters." /></td></tr> : filtSales.map(s => <tr key={s.id} className="border-b border-border/50 last:border-0"><Td><span className="text-primary font-semibold">{s.invoiceNo}</span></Td><Td>{s.customerName}</Td><Td>{s.date}</Td><Td><Badge label={s.paymentMethod} v={s.paymentMethod === "cash" ? "success" : "info"} /></Td><Td right mono><span className="font-bold">{cur(s.total, settings.currency)}</span></Td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "purchases" && (
        <div>
          {dateFilters}
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Purchases</p><p className="text-2xl font-bold text-blue-600">{filtPurchases.length}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Cost</p><p className="text-2xl font-bold font-mono">{cur(totalPurchCost, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Paid</p><p className="text-2xl font-bold font-mono text-emerald-600">{cur(filtPurchases.reduce((a, p) => a + p.paid, 0), settings.currency)}</p></div>
          </div>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full"><thead className="bg-muted/40 border-b border-border"><tr><Th>Invoice</Th><Th>Supplier</Th><Th>Date</Th><Th right>Items</Th><Th right>Total</Th><Th right>Paid</Th><Th right>Balance</Th></tr></thead>
              <tbody>{filtPurchases.length === 0 ? <tr><td colSpan={7}><Empty icon={ShoppingBag} title="No purchases in range" desc="Adjust your date filters." /></td></tr> : filtPurchases.map(p => <tr key={p.id} className="border-b border-border/50 last:border-0"><Td><span className="text-primary font-semibold">{p.invoiceNo}</span></Td><Td>{p.supplierName}</Td><Td>{p.date}</Td><Td right mono>{p.items.length}</Td><Td right mono><span className="font-bold">{cur(p.total, settings.currency)}</span></Td><Td right mono><span className="text-emerald-600">{cur(p.paid, settings.currency)}</span></Td><Td right mono><span className={p.total - p.paid > 0 ? "text-red-500 font-bold" : "text-muted-foreground"}>{cur(p.total - p.paid, settings.currency)}</span></Td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "expenses" && (
        <div>
          {dateFilters}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Expenses</p><p className="text-2xl font-bold text-red-500 font-mono">{cur(totalExpCost, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Expense Count</p><p className="text-2xl font-bold">{filtExpenses.length}</p></div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold mb-4">By Category</h3>
              <div className="space-y-2">
                {EXPENSE_CATS.map((cat, i) => {
                  const amt = filtExpenses.filter(e => e.category === cat).reduce((a, e) => a + e.amount, 0);
                  const pct = totalExpCost ? Math.round((amt / totalExpCost) * 100) : 0;
                  if (amt === 0) return null;
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-sm mb-1"><span className="font-medium">{cat}</span><span className="font-mono text-muted-foreground">{cur(amt, settings.currency)} ({pct}%)</span></div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: reportCatColors[i % reportCatColors.length] }} /></div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <table className="w-full"><thead className="bg-muted/40 border-b border-border"><tr><Th>Date</Th><Th>Category</Th><Th>Description</Th><Th right>Amount</Th></tr></thead>
                <tbody>{filtExpenses.length === 0 ? <tr><td colSpan={4}><Empty icon={Wallet} title="No expenses in range" desc="" /></td></tr> : filtExpenses.map(e => <tr key={e.id} className="border-b border-border/50 last:border-0"><Td>{e.date}</Td><Td><Badge label={e.category} v="neutral" /></Td><Td>{e.description}</Td><Td right mono><span className="text-red-500 font-bold">{cur(e.amount, settings.currency)}</span></Td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "profit" && (
        <div>
          {dateFilters}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Revenue</p><p className="text-xl font-bold font-mono text-primary">{cur(totalSalesRev, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Gross Profit</p><p className="text-xl font-bold font-mono text-emerald-600">{cur(grossProfit, settings.currency)}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Expenses</p><p className="text-xl font-bold font-mono text-red-500">{cur(totalExpCost, settings.currency)}</p></div>
            <div className={`border rounded-xl p-4 ${netProfit >= 0 ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900" : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"}`}><p className="text-xs text-muted-foreground uppercase">Net Profit</p><p className={`text-xl font-bold font-mono ${netProfit >= 0 ? "text-emerald-600" : "text-red-500"}`}>{cur(Math.abs(netProfit), settings.currency)}</p></div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4">Monthly Profit Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY_DATA.map(m => ({ ...m, profit: m.sales - m.purchases - m.expenses }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(v: number) => [cur(v, settings.currency), ""]} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="sales" name="Sales" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#059669" radius={[4, 4, 0, 0]} />
                <Legend iconType="circle" iconSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === "inventory" && (
        <div>
          <div className="flex justify-end mb-5 gap-3">
            <Btn variant="secondary" onClick={() => toast.success("Inventory exported!")} sz="md"><Download size={15} />Export PDF</Btn>
            <Btn variant="secondary" onClick={() => toast.success("Excel file generated!")} sz="md"><Download size={15} />Export Excel</Btn>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Products</p><p className="text-2xl font-bold">{products.length}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Total Stock Units</p><p className="text-2xl font-bold font-mono">{products.reduce((a, p) => a + p.stock, 0).toLocaleString()}</p></div>
            <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs text-muted-foreground uppercase">Inventory Value</p><p className="text-2xl font-bold font-mono text-primary">{cur(products.reduce((a, p) => a + p.purchasePrice * p.stock, 0), settings.currency)}</p></div>
          </div>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full"><thead className="bg-muted/40 border-b border-border"><tr><Th>Product</Th><Th>SKU</Th><Th right>Stock</Th><Th right>Min Stock</Th><Th right>Unit Cost</Th><Th right>Stock Value</Th><Th>Health</Th></tr></thead>
              <tbody>{products.map(p => {
                const status = p.stock === 0 ? "out" : p.stock <= p.minStock ? "low" : "ok";
                return <tr key={p.id} className="border-b border-border/50 last:border-0"><Td><span className="font-semibold">{p.name}</span></Td><Td mono>{p.sku}</Td><Td right mono><span className={`font-bold ${status === "out" ? "text-red-500" : status === "low" ? "text-amber-600" : ""}`}>{p.stock}</span></Td><Td right mono>{p.minStock}</Td><Td right mono>{cur(p.purchasePrice, settings.currency)}</Td><Td right mono><span className="text-blue-600 font-semibold">{cur(p.purchasePrice * p.stock, settings.currency)}</span></Td><Td><Badge label={status === "out" ? "Out of Stock" : status === "low" ? "Low Stock" : "Healthy"} v={status === "out" ? "danger" : status === "low" ? "warning" : "success"} /></Td></tr>;
              })}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Settings Page ──────────────────────────────────────────────────────────

function SettingsPage({ settings, setSettings }: { settings: AppSettings; setSettings: React.Dispatch<React.SetStateAction<AppSettings>>; }) {
  const [form, setForm] = useState(settings);
  const fv = (k: keyof AppSettings, v: string | number) => setForm(f => ({ ...f, [k]: v }));
  const save = () => { setSettings(form); toast.success("Settings saved successfully!"); };

  return (
    <div>
      <PH title="Settings" sub="Manage your business settings" action={<Btn onClick={save}><Check size={15} />Save Settings</Btn>} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-foreground">Company Information</h3>
          <Inp label="Company Name" value={form.companyName} onChange={e => fv("companyName", e.target.value)} />
          <Inp label="Tagline" value={form.tagline} onChange={e => fv("tagline", e.target.value)} />
          <Inp label="Phone" value={form.phone} onChange={e => fv("phone", e.target.value)} />
          <Inp label="Email" value={form.email} onChange={e => fv("email", e.target.value)} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Address</label>
            <textarea value={form.address} onChange={e => fv("address", e.target.value)} className="w-full px-3 py-2.5 bg-muted/60 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none h-20" />
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-foreground">Billing Settings</h3>
          <Sel label="Currency" value={form.currency} onChange={e => fv("currency", e.target.value)}>
            {["PKR", "USD", "EUR", "GBP", "AED", "SAR"].map(c => <option key={c} value={c}>{c}</option>)}
          </Sel>
          <Inp label="Default Tax Rate (%)" type="number" value={form.taxRate} onChange={e => fv("taxRate", parseFloat(e.target.value) || 0)} min={0} max={100} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">Receipt Footer Text</label>
            <textarea value={form.receiptFooter} onChange={e => fv("receiptFooter", e.target.value)} className="w-full px-3 py-2.5 bg-muted/60 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none h-20" />
          </div>
          <div className="mt-4 p-4 bg-muted/40 rounded-xl">
            <p className="text-sm font-semibold text-foreground mb-2">Receipt Preview</p>
            <div className="text-center text-xs space-y-1 text-muted-foreground">
              <p className="font-bold text-foreground">{form.companyName}</p>
              <p>{form.tagline}</p>
              <p>{form.address}</p>
              <p>{form.phone}</p>
              <p className="border-t border-border pt-1 mt-1">{form.receiptFooter}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Login Page ─────────────────────────────────────────────────────────────

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("demo@luxelinens.pk");
  const [password, setPassword] = useState("demo123");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (!email || !password) { toast.error("Please enter credentials!"); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); toast.success("Welcome back!"); }, 1000);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Package2 size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">LuxeLinens POS</h1>
          <p className="text-muted-foreground mt-1 text-sm">Premium Bedsheets & Home Textiles</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">
          <h2 className="text-lg font-bold text-foreground mb-1">Sign In</h2>
          <p className="text-sm text-muted-foreground mb-6">Enter your credentials to access the POS system</p>

          <div className="space-y-4">
            <Inp label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@luxelinens.pk" />
            <Inp label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>

          <button onClick={handleLogin} disabled={loading} className="w-full mt-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle size={16} />}
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="mt-5 p-3 bg-primary/5 border border-primary/20 rounded-xl">
            <p className="text-xs font-semibold text-primary mb-1">Demo Credentials</p>
            <p className="text-xs text-muted-foreground">Email: demo@luxelinens.pk</p>
            <p className="text-xs text-muted-foreground">Password: demo123</p>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">LuxeLinens POS System v2.0 · Enterprise Edition</p>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [categories, setCategories] = useState<Category[]>(INIT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INIT_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(INIT_CUSTOMERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INIT_SUPPLIERS);
  const [sales, setSales] = useState<Sale[]>(INIT_SALES);
  const [purchases, setPurchases] = useState<Purchase[]>(INIT_PURCHASES);
  const [expenses, setExpenses] = useState<Expense[]>(INIT_EXPENSES);
  const [ledger, setLedger] = useState<LedgerEntry[]>(INIT_LEDGER);
  const [settings, setSettings] = useState<AppSettings>(INIT_SETTINGS);

  // Dark mode init handled inline in toggleDark

  const toggleDark = () => {
    setDarkMode(d => {
      const next = !d;
      if (next) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return next;
    });
  };

  const lowStockCount = products.filter(p => p.stock <= p.minStock && p.status === "active").length;

  if (!loggedIn) return (
    <>
      <style>{`* { font-family: 'Plus Jakarta Sans', sans-serif; } .font-mono { font-family: 'JetBrains Mono', monospace; }`}</style>
      <Toaster position="top-right" richColors />
      <LoginPage onLogin={() => setLoggedIn(true)} />
    </>
  );

  const pageTitle = NAV.find(n => n.id === page)?.label || "Dashboard";

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage products={products} sales={sales} purchases={purchases} customers={customers} suppliers={suppliers} expenses={expenses} settings={settings} />;
      case "pos": return <POSPage products={products} categories={categories} customers={customers} sales={sales} setSales={setSales} setProducts={setProducts} setCustomers={setCustomers} setLedger={setLedger} settings={settings} />;
      case "products": return <ProductsPage products={products} categories={categories} setProducts={setProducts} settings={settings} />;
      case "categories": return <CategoriesPage categories={categories} setCategories={setCategories} products={products} />;
      case "customers": return <CustomersPage customers={customers} setCustomers={setCustomers} sales={sales} ledger={ledger} settings={settings} />;
      case "suppliers": return <SuppliersPage suppliers={suppliers} setSuppliers={setSuppliers} purchases={purchases} ledger={ledger} settings={settings} />;
      case "purchases": return <PurchasesPage products={products} suppliers={suppliers} purchases={purchases} setPurchases={setPurchases} setProducts={setProducts} setSuppliers={setSuppliers} setLedger={setLedger} settings={settings} />;
      case "sales": return <SalesHistoryPage sales={sales} settings={settings} />;
      case "inventory": return <InventoryPage products={products} categories={categories} settings={settings} />;
      case "cLedger": return <CustomerLedgerPage customers={customers} ledger={ledger} settings={settings} />;
      case "sLedger": return <SupplierLedgerPage suppliers={suppliers} ledger={ledger} settings={settings} />;
      case "expenses": return <ExpensesPage expenses={expenses} setExpenses={setExpenses} settings={settings} />;
      case "reports": return <ReportsPage sales={sales} purchases={purchases} expenses={expenses} products={products} settings={settings} />;
      case "settings": return <SettingsPage settings={settings} setSettings={setSettings} />;
      default: return null;
    }
  };

  return (
    <>
      <style>{`
        * { font-family: 'Plus Jakarta Sans', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 9999px; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      <Toaster position="top-right" richColors closeButton />

      <div className="flex h-screen bg-background overflow-hidden">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? "w-56" : "w-16"} shrink-0 transition-all duration-300 bg-sidebar flex flex-col overflow-hidden`}>
          {/* Logo */}
          <div className="h-14 flex items-center px-4 border-b border-sidebar-border shrink-0">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <Package2 size={15} className="text-white" />
            </div>
            {sidebarOpen && <div className="ml-2.5 overflow-hidden"><p className="text-sidebar-foreground font-bold text-sm leading-none truncate">LuxeLinens</p><p className="text-sidebar-foreground/50 text-xs truncate">POS System</p></div>}
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5" style={{ scrollbarWidth: "none" }}>
            {NAV.map(({ id, label, icon: Icon, highlight }) => {
              const active = page === id;
              return (
                <button key={id} onClick={() => setPage(id)}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-sm font-semibold transition-all ${active ? "bg-primary text-white" : highlight ? "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground" : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}>
                  <Icon size={16} className="shrink-0" />
                  {sidebarOpen && <span className="truncate">{label}</span>}
                  {sidebarOpen && id === "inventory" && lowStockCount > 0 && <span className="ml-auto text-xs bg-amber-500 text-white rounded-full px-1.5 py-0.5 font-bold">{lowStockCount}</span>}
                </button>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-2 border-t border-sidebar-border shrink-0">
            <button onClick={() => { setLoggedIn(false); toast.success("Logged out successfully!"); }}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-sm font-semibold text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors">
              <LogOut size={16} className="shrink-0" />
              {sidebarOpen && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Header */}
          <header className="h-14 shrink-0 bg-card border-b border-border flex items-center px-4 gap-3">
            <button onClick={() => setSidebarOpen(o => !o)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Menu size={18} />
            </button>
            <div className="flex-1 flex items-center gap-2">
              <span className="text-muted-foreground text-sm">Home</span>
              <ChevronRight size={14} className="text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">{pageTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              {lowStockCount > 0 && (
                <button onClick={() => setPage("inventory")} className="relative p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                  <Bell size={18} />
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{lowStockCount}</span>
                </button>
              )}
              <button onClick={toggleDark} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-border">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">A</div>
                <span className="text-sm font-semibold text-foreground hidden sm:block">Admin</span>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className={`flex-1 overflow-y-auto ${page === "pos" ? "p-4" : "p-5"}`} style={{ scrollbarWidth: "thin" }}>
            {renderPage()}
          </main>
        </div>
      </div>
    </>
  );
}
