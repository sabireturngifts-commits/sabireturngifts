import crypto from "node:crypto";
import { getDatabaseStatus } from "../config/database.js";
import { CustomerModel, type StoredCustomer } from "../models/Customer.js";
import { InquiryModel } from "../models/Inquiry.js";
import { readRuntimeDb, writeRuntimeDb } from "../storage/runtimeStore.js";
import type {
  AdminCustomerRecord,
  BulkInquiryRecord,
  Cart,
  CustomerActiveCartSnapshot,
  CustomerOrderItem,
  CustomerOrderRecord,
} from "../types/catalog.js";
import { verifyCustomerToken } from "./authService.js";
import { getOrCreateCart } from "./cartService.js";
import { getStoreSettings } from "./storeSettingsService.js";

function emptyCartSnapshot(updatedAt = new Date().toISOString()): CustomerActiveCartSnapshot {
  return {
    items: [],
    totalItems: 0,
    subtotal: 0,
    updatedAt,
  };
}

function toOrderItemsFromCart(cart: Cart): CustomerOrderItem[] {
  return cart.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: Math.round(item.unitPrice * item.quantity * 100) / 100,
    customisationNote: item.customisationNote,
  }));
}

function normalizeCustomerRow(doc: StoredCustomer): AdminCustomerRecord {
  const orders = Array.isArray(doc.orders) ? doc.orders : [];
  const activeCart = doc.activeCart ?? emptyCartSnapshot(doc.createdAt);
  const totalOrdersCount =
    typeof doc.totalOrdersCount === "number" ? doc.totalOrdersCount : orders.length;
  const totalPurchasedValue =
    typeof doc.totalPurchasedValue === "number"
      ? doc.totalPurchasedValue
      : orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  return {
    id: doc.id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    avatarUrl: doc.avatarUrl,
    authProvider: doc.authProvider ?? "email",
    cartSessionIds: Array.isArray(doc.cartSessionIds) ? doc.cartSessionIds : [],
    activeCart: {
      items: Array.isArray(activeCart.items) ? activeCart.items : [],
      totalItems: Number(activeCart.totalItems ?? 0),
      subtotal: Number(activeCart.subtotal ?? 0),
      updatedAt: activeCart.updatedAt || doc.createdAt,
    },
    orders,
    totalOrdersCount,
    totalPurchasedValue,
    lastActivityAt: doc.lastActivityAt || activeCart.updatedAt || doc.createdAt,
    createdAt: doc.createdAt,
  };
}

function buildGuestEmail(seed: string): string {
  const clean = seed
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "")
    .slice(0, 40);
  return `guest-${clean || crypto.randomBytes(4).toString("hex")}@guest.sabireturngifts.local`;
}

function getAuthenticatedCustomerId(customerToken?: string): string | null {
  if (!customerToken?.trim()) return null;
  const decoded = verifyCustomerToken(customerToken.trim());
  return decoded?.id ?? null;
}

async function findCustomerByLookup(params: {
  customerId?: string | null;
  email?: string;
  phone?: string;
  cartId?: string;
}): Promise<StoredCustomer | null> {
  const email = params.email?.trim().toLowerCase();
  const phone = params.phone?.trim();
  const cartId = params.cartId?.trim();

  if (getDatabaseStatus().connected) {
    if (params.customerId) {
      const byId = await CustomerModel.findOne({ id: params.customerId }).lean<StoredCustomer | null>();
      if (byId) return byId;
    }
    if (email) {
      const byEmail = await CustomerModel.findOne({ email }).lean<StoredCustomer | null>();
      if (byEmail) return byEmail;
    }
    if (phone) {
      const byPhone = await CustomerModel.findOne({ phone }).lean<StoredCustomer | null>();
      if (byPhone) return byPhone;
    }
    if (cartId) {
      const byCart = await CustomerModel.findOne({
        cartSessionIds: cartId,
      }).lean<StoredCustomer | null>();
      if (byCart) return byCart;
    }
    return null;
  }

  const db = readRuntimeDb();
  if (params.customerId) {
    const byId = db.customers.find((c) => c.id === params.customerId);
    if (byId) return byId;
  }
  if (email) {
    const byEmail = db.customers.find((c) => c.email === email);
    if (byEmail) return byEmail;
  }
  if (phone) {
    const byPhone = db.customers.find((c) => c.phone && c.phone === phone);
    if (byPhone) return byPhone;
  }
  if (cartId) {
    const byCart = db.customers.find((c) => c.cartSessionIds?.includes(cartId));
    if (byCart) return byCart;
  }
  return null;
}

async function saveCustomerRecord(record: StoredCustomer): Promise<void> {
  if (getDatabaseStatus().connected) {
    await CustomerModel.findOneAndUpdate(
      { id: record.id },
      { $set: record },
      { upsert: true, returnDocument: "after" }
    );
    return;
  }

  const db = readRuntimeDb();
  const idx = db.customers.findIndex((c) => c.id === record.id);
  if (idx === -1) {
    db.customers.push(record);
  } else {
    db.customers[idx] = record;
  }
  writeRuntimeDb(db);
}

/**
 * Merges a temporary guest cart/order record into a newly signed-in user record
 * so all activity stays in one unified row per user.
 */
export async function linkCartSessionToCustomer(
  customerId: string,
  cartId?: string
): Promise<void> {
  const cleanCartId = cartId?.trim();
  if (!cleanCartId) return;

  const [target, cart] = await Promise.all([
    findCustomerByLookup({ customerId }),
    getOrCreateCart(cleanCartId),
  ]);
  if (!target) return;

  const sessionSet = new Set(target.cartSessionIds ?? []);
  sessionSet.add(cleanCartId);

  let mergedOrders = [...(target.orders ?? [])];
  let mergedCart: CustomerActiveCartSnapshot =
    cart.items.length > 0
      ? {
          items: cart.items,
          totalItems: cart.totalItems,
          subtotal: cart.subtotal,
          updatedAt: cart.updatedAt,
        }
      : target.activeCart ?? emptyCartSnapshot();

  // Merge and remove any temporary guest row tied to this browser session
  if (getDatabaseStatus().connected) {
    const guests = await CustomerModel.find({
      id: { $ne: target.id },
      authProvider: "guest",
      cartSessionIds: cleanCartId,
    }).lean<StoredCustomer[]>();

    for (const guest of guests) {
      for (const sid of guest.cartSessionIds ?? []) sessionSet.add(sid);
      const existingOrderIds = new Set(mergedOrders.map((o) => o.orderId));
      for (const o of guest.orders ?? []) {
        if (!existingOrderIds.has(o.orderId)) {
          mergedOrders.unshift(o);
        }
      }
      if (mergedCart.items.length === 0 && guest.activeCart?.items?.length) {
        mergedCart = guest.activeCart;
      }
      await CustomerModel.deleteOne({ id: guest.id });
    }
  } else {
    const db = readRuntimeDb();
    const guests = db.customers.filter(
      (c) =>
        c.id !== target.id &&
        c.authProvider === "guest" &&
        c.cartSessionIds?.includes(cleanCartId)
    );
    for (const guest of guests) {
      for (const sid of guest.cartSessionIds ?? []) sessionSet.add(sid);
      const existingOrderIds = new Set(mergedOrders.map((o) => o.orderId));
      for (const o of guest.orders ?? []) {
        if (!existingOrderIds.has(o.orderId)) {
          mergedOrders.unshift(o);
        }
      }
      if (mergedCart.items.length === 0 && guest.activeCart?.items?.length) {
        mergedCart = guest.activeCart;
      }
    }
    db.customers = db.customers.filter(
      (c) =>
        !(
          c.id !== target.id &&
          c.authProvider === "guest" &&
          c.cartSessionIds?.includes(cleanCartId)
        )
    );
    writeRuntimeDb(db);
  }

  const now = new Date().toISOString();
  const totalOrdersCount = mergedOrders.length;
  const totalPurchasedValue = mergedOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );

  await saveCustomerRecord({
    ...target,
    cartSessionIds: Array.from(sessionSet),
    activeCart: mergedCart,
    orders: mergedOrders,
    totalOrdersCount,
    totalPurchasedValue,
    lastActivityAt: now,
  });
}

export async function syncCartToCustomer(params: {
  customerToken?: string;
  cart: Cart;
}): Promise<void> {
  const { customerToken, cart } = params;
  const customerId = getAuthenticatedCustomerId(customerToken);
  let customer = await findCustomerByLookup({
    customerId,
    cartId: cart.cartId,
  });

  const now = new Date().toISOString();
  const snapshot: CustomerActiveCartSnapshot = {
    items: cart.items,
    totalItems: cart.totalItems,
    subtotal: cart.subtotal,
    updatedAt: cart.updatedAt || now,
  };

  if (!customer) {
    // Only auto-create a guest customer row once they actually add something to cart
    if (cart.items.length === 0) return;
    customer = {
      id: `guest-${crypto.randomBytes(4).toString("hex")}`,
      name: `Guest Shopper (${cart.cartId.slice(-5)})`,
      email: buildGuestEmail(cart.cartId),
      authProvider: "guest",
      cartSessionIds: [cart.cartId],
      activeCart: snapshot,
      orders: [],
      totalOrdersCount: 0,
      totalPurchasedValue: 0,
      lastActivityAt: now,
      createdAt: now,
    };
  } else {
    const sessions = Array.from(new Set([...(customer.cartSessionIds ?? []), cart.cartId]));
    customer = {
      ...customer,
      cartSessionIds: sessions,
      activeCart: snapshot,
      lastActivityAt: now,
    };
  }

  await saveCustomerRecord(customer);
}

export async function recordCartCheckoutToCustomer(params: {
  customerToken?: string;
  cartId: string;
  name?: string;
  email?: string;
  phone?: string;
  notes?: string;
}): Promise<{ order: CustomerOrderRecord; customerId: string }> {
  const cart = await getOrCreateCart(params.cartId);
  if (cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const customerId = getAuthenticatedCustomerId(params.customerToken);
  const now = new Date().toISOString();
  const isMember = Boolean(customerId);
  const settings = await getStoreSettings();
  const subtotal = Math.round(cart.subtotal * 100) / 100;
  const discountAmount = isMember
    ? Math.round(subtotal * (settings.memberDiscountPercent / 100))
    : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount);

  const order: CustomerOrderRecord = {
    orderId: `ORD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    source: "whatsapp-checkout",
    items: toOrderItemsFromCart(cart),
    subtotal,
    discountAmount,
    totalAmount,
    estimatedQuantity: cart.totalItems,
    notes: params.notes?.trim() || "WhatsApp Checkout",
    status: "received",
    createdAt: now,
  };

  let customer = await findCustomerByLookup({
    customerId,
    email: params.email,
    phone: params.phone,
    cartId: params.cartId,
  });

  if (!customer) {
    customer = {
      id: `guest-${crypto.randomBytes(4).toString("hex")}`,
      name: params.name?.trim() || `WhatsApp Buyer (${cart.cartId.slice(-5)})`,
      email: params.email?.trim().toLowerCase() || buildGuestEmail(params.phone || params.cartId),
      phone: params.phone?.trim() || undefined,
      authProvider: "guest",
      cartSessionIds: [params.cartId],
      activeCart: {
        items: cart.items,
        totalItems: cart.totalItems,
        subtotal: cart.subtotal,
        updatedAt: cart.updatedAt,
      },
      orders: [order],
      totalOrdersCount: 1,
      totalPurchasedValue: totalAmount,
      lastActivityAt: now,
      createdAt: now,
    };
  } else {
    const orders = [order, ...(customer.orders ?? [])];
    const totalPurchasedValue = orders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    customer = {
      ...customer,
      name:
        customer.authProvider === "guest" && params.name?.trim()
          ? params.name.trim()
          : customer.name,
      phone: customer.phone || params.phone?.trim() || undefined,
      cartSessionIds: Array.from(new Set([...(customer.cartSessionIds ?? []), params.cartId])),
      activeCart: {
        items: cart.items,
        totalItems: cart.totalItems,
        subtotal: cart.subtotal,
        updatedAt: cart.updatedAt,
      },
      orders,
      totalOrdersCount: orders.length,
      totalPurchasedValue,
      lastActivityAt: now,
    };
  }

  await saveCustomerRecord(customer);
  return { order, customerId: customer.id };
}

export async function recordComboOrderToCustomer(params: {
  customerToken?: string;
  cartId?: string;
  name: string;
  phone: string;
  comboTitle: string;
  boxQuantity: number;
  items: Array<{ productId: string; name: string; quantity: number; unitPrice: number }>;
  notes?: string;
}): Promise<{ order: CustomerOrderRecord; customerId: string }> {
  const name = params.name.trim();
  const phone = params.phone.trim();
  if (!name || !phone) {
    throw new Error("Customer name and mobile number are required.");
  }
  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new Error("Select at least one gift item for your custom combo.");
  }

  const boxQuantity = Math.max(1, Number(params.boxQuantity) || 1);
  const perBoxSubtotal = params.items.reduce(
    (sum, it) => sum + Number(it.unitPrice) * Number(it.quantity),
    0
  );
  const totalAmount = Math.round(perBoxSubtotal * boxQuantity * 100) / 100;
  const now = new Date().toISOString();
  const customerId = getAuthenticatedCustomerId(params.customerToken);

  const orderItems: CustomerOrderItem[] = params.items.map((it) => ({
    productId: it.productId,
    name: `${it.name} (${it.quantity}/box × ${boxQuantity} boxes)`,
    quantity: Number(it.quantity) * boxQuantity,
    unitPrice: Number(it.unitPrice),
    lineTotal: Math.round(Number(it.unitPrice) * Number(it.quantity) * boxQuantity * 100) / 100,
    customisationNote: params.comboTitle,
  }));

  const order: CustomerOrderRecord = {
    orderId: `CMB-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    source: "combo-builder",
    items: orderItems,
    subtotal: totalAmount,
    discountAmount: 0,
    totalAmount,
    estimatedQuantity: boxQuantity,
    occasion: params.comboTitle,
    notes: params.notes?.trim() || `Custom Combo: ${params.comboTitle}`,
    status: "received",
    createdAt: now,
  };

  let customer = await findCustomerByLookup({
    customerId,
    phone,
    cartId: params.cartId,
  });

  if (!customer) {
    customer = {
      id: `guest-${crypto.randomBytes(4).toString("hex")}`,
      name,
      email: buildGuestEmail(phone),
      phone,
      authProvider: "guest",
      cartSessionIds: params.cartId ? [params.cartId] : [],
      activeCart: emptyCartSnapshot(now),
      orders: [order],
      totalOrdersCount: 1,
      totalPurchasedValue: totalAmount,
      lastActivityAt: now,
      createdAt: now,
    };
  } else {
    const orders = [order, ...(customer.orders ?? [])];
    customer = {
      ...customer,
      name: customer.authProvider === "guest" ? name : customer.name,
      phone: customer.phone || phone,
      cartSessionIds: params.cartId
        ? Array.from(new Set([...(customer.cartSessionIds ?? []), params.cartId]))
        : customer.cartSessionIds ?? [],
      orders,
      totalOrdersCount: orders.length,
      totalPurchasedValue: orders.reduce(
        (sum, o) => sum + (Number(o.totalAmount) || 0),
        0
      ),
      lastActivityAt: now,
    };
  }

  await saveCustomerRecord(customer);
  return { order, customerId: customer.id };
}

export async function recordInquiryOrderToCustomer(params: {
  customerToken?: string;
  cartId?: string;
  inquiry: BulkInquiryRecord;
}): Promise<void> {
  const { customerToken, cartId, inquiry } = params;
  const customerId = getAuthenticatedCustomerId(customerToken);
  const now = new Date().toISOString();

  const cart = cartId ? await getOrCreateCart(cartId) : null;
  const items = cart && cart.items.length > 0 ? toOrderItemsFromCart(cart) : [];
  const subtotal = cart && cart.items.length > 0 ? cart.subtotal : 0;

  const order: CustomerOrderRecord = {
    orderId: inquiry.id,
    source: "bulk-inquiry",
    items,
    subtotal,
    discountAmount: 0,
    totalAmount: subtotal,
    estimatedQuantity: inquiry.estimatedQuantity,
    occasion: inquiry.occasion,
    eventDate: inquiry.eventDate,
    notes: inquiry.notes || `Category: ${inquiry.categoryInterest}`,
    status: inquiry.status,
    createdAt: inquiry.createdAt,
  };

  let customer = await findCustomerByLookup({
    customerId,
    email: inquiry.email,
    phone: inquiry.phone,
    cartId,
  });

  if (!customer) {
    customer = {
      id: `guest-${crypto.randomBytes(4).toString("hex")}`,
      name: inquiry.name,
      email: inquiry.email?.trim().toLowerCase() || buildGuestEmail(inquiry.phone),
      phone: inquiry.phone,
      authProvider: "guest",
      cartSessionIds: cartId ? [cartId] : [],
      activeCart: cart
        ? {
            items: cart.items,
            totalItems: cart.totalItems,
            subtotal: cart.subtotal,
            updatedAt: cart.updatedAt,
          }
        : emptyCartSnapshot(now),
      orders: [order],
      totalOrdersCount: 1,
      totalPurchasedValue: order.totalAmount,
      lastActivityAt: now,
      createdAt: now,
    };
  } else {
    const orders = [order, ...(customer.orders ?? [])];
    const totalPurchasedValue = orders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    customer = {
      ...customer,
      name:
        customer.authProvider === "guest" && inquiry.name
          ? inquiry.name
          : customer.name,
      phone: customer.phone || inquiry.phone,
      cartSessionIds: cartId
        ? Array.from(new Set([...(customer.cartSessionIds ?? []), cartId]))
        : customer.cartSessionIds ?? [],
      orders,
      totalOrdersCount: orders.length,
      totalPurchasedValue,
      lastActivityAt: now,
    };
  }

  await saveCustomerRecord(customer);
}

export async function syncOrderStatusInCustomers(
  orderId: string,
  status: CustomerOrderRecord["status"]
): Promise<void> {
  if (getDatabaseStatus().connected) {
    await CustomerModel.updateMany(
      { "orders.orderId": orderId },
      { $set: { "orders.$.status": status, lastActivityAt: new Date().toISOString() } }
    );
    return;
  }

  const db = readRuntimeDb();
  let changed = false;
  for (const c of db.customers) {
    if (!c.orders) continue;
    for (const o of c.orders) {
      if (o.orderId === orderId) {
        o.status = status;
        c.lastActivityAt = new Date().toISOString();
        changed = true;
      }
    }
  }
  if (changed) writeRuntimeDb(db);
}

export async function updateCustomerOrderStatusAdmin(
  customerId: string,
  orderId: string,
  status: CustomerOrderRecord["status"]
): Promise<AdminCustomerRecord> {
  const customer = await findCustomerByLookup({ customerId });
  if (!customer) {
    throw new Error("Customer not found.");
  }

  const orders = (customer.orders ?? []).map((o) =>
    o.orderId === orderId ? { ...o, status } : o
  );
  if (!orders.some((o) => o.orderId === orderId)) {
    throw new Error("Order not found for this customer.");
  }

  const updated: StoredCustomer = {
    ...customer,
    orders,
    lastActivityAt: new Date().toISOString(),
  };
  await saveCustomerRecord(updated);

  // Also keep Inquiries collection in sync if this order came from an inquiry
  if (orderId.startsWith("INQ-")) {
    if (getDatabaseStatus().connected) {
      await InquiryModel.updateOne({ id: orderId }, { $set: { status } });
    } else {
      const db = readRuntimeDb();
      const inq = db.inquiries.find((i) => i.id === orderId);
      if (inq) {
        inq.status = status;
        writeRuntimeDb(db);
      }
    }
  }

  return normalizeCustomerRow(updated);
}

export async function getAllCustomersAdmin(): Promise<{
  summary: {
    totalCustomers: number;
    registeredCount: number;
    activeCartCustomersCount: number;
    totalOrdersCount: number;
    totalPurchasedValue: number;
  };
  customers: AdminCustomerRecord[];
}> {
  let docs: StoredCustomer[];
  if (getDatabaseStatus().connected) {
    docs = await CustomerModel.find({})
      .sort({ lastActivityAt: -1, createdAt: -1 })
      .lean<StoredCustomer[]>();
  } else {
    docs = [...readRuntimeDb().customers].sort((a, b) =>
      (b.lastActivityAt || b.createdAt).localeCompare(a.lastActivityAt || a.createdAt)
    );
  }

  const customers = docs.map(normalizeCustomerRow);
  return {
    summary: {
      totalCustomers: customers.length,
      registeredCount: customers.filter((c) => c.authProvider !== "guest").length,
      activeCartCustomersCount: customers.filter((c) => c.activeCart.totalItems > 0).length,
      totalOrdersCount: customers.reduce((sum, c) => sum + c.totalOrdersCount, 0),
      totalPurchasedValue: customers.reduce((sum, c) => sum + c.totalPurchasedValue, 0),
    },
    customers,
  };
}
