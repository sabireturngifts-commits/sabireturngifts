import { useMemo, useState } from "react";
import {
  Search,
  ShoppingBag,
  ShoppingCart,
  UserCheck,
  Users,
} from "lucide-react";
import type {
  AdminCustomerRecord,
  AdminCustomersSummary,
  CustomerOrderRecord,
} from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn, formatINR } from "@/lib/utils";

interface AdminCustomerManagerProps {
  customers: AdminCustomerRecord[];
  summary: AdminCustomersSummary | null;
  onUpdated: () => Promise<void>;
}

type CustomerFilter = "all" | "orders" | "cart" | "registered";

export function AdminCustomerManager({
  customers,
  summary,
  onUpdated,
}: AdminCustomerManagerProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [updatingOrderKey, setUpdatingOrderKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filter === "orders" && c.totalOrdersCount === 0) return false;
      if (filter === "cart" && c.activeCart.totalItems === 0) return false;
      if (filter === "registered" && c.authProvider === "guest") return false;

      if (!q) return true;
      const inProfile =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q);
      const inCart = c.activeCart.items.some((i) => i.name.toLowerCase().includes(q));
      const inOrders = c.orders.some(
        (o) =>
          o.orderId.toLowerCase().includes(q) ||
          (o.occasion ?? "").toLowerCase().includes(q) ||
          o.items.some((i) => i.name.toLowerCase().includes(q))
      );
      return inProfile || inCart || inOrders;
    });
  }, [customers, filter, search]);

  const handleStatusChange = async (
    customerId: string,
    orderId: string,
    status: CustomerOrderRecord["status"]
  ) => {
    const key = `${customerId}:${orderId}`;
    setUpdatingOrderKey(key);
    setStatusMessage(null);
    try {
      await api.updateAdminCustomerOrderStatus(customerId, orderId, status);
      setStatusMessage(`Order ${orderId} updated to "${status}".`);
      await onUpdated();
    } finally {
      setUpdatingOrderKey(null);
    }
  };

  const statCards = [
    {
      label: "Total Customers",
      value: summary?.totalCustomers ?? customers.length,
      icon: Users,
    },
    {
      label: "Signed-In Members",
      value:
        summary?.registeredCount ??
        customers.filter((c) => c.authProvider !== "guest").length,
      icon: UserCheck,
    },
    {
      label: "Active Carts",
      value:
        summary?.activeCartCustomersCount ??
        customers.filter((c) => c.activeCart.totalItems > 0).length,
      icon: ShoppingCart,
    },
    {
      label: "Total Orders & Value",
      value: `${summary?.totalOrdersCount ?? 0} (${formatINR(summary?.totalPurchasedValue ?? 0)})`,
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-lg border border-[#E3E6DC] bg-[#FFFFFF] p-4"
            >
              <div className="flex items-center justify-between text-xs font-medium text-[#5B655B]">
                <span>{card.label}</span>
                <Icon className="size-4 text-[#064E3B]" />
              </div>
              <div className="mt-2 font-heading text-xl font-bold text-[#202820]">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-[#E3E6DC] bg-[#FFFFFF] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#5B655B]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, product, or ORD/INQ ID..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All Users" },
                { id: "orders", label: "Has Purchases" },
                { id: "cart", label: "Has Active Cart" },
                { id: "registered", label: "Signed-In Members" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
                  filter === tab.id
                    ? "border-[#064E3B] bg-[#064E3B] text-[#F8F7F0]"
                    : "border-[#E3E6DC] bg-[#F8F7F0] text-[#202820] hover:bg-[#FFFFFF]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {statusMessage && (
          <div className="mt-3 rounded-md border border-[#178E46]/30 bg-[#12261C] px-3 py-2 text-xs font-medium text-[#064E3B]">
            {statusMessage}
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E3E6DC] bg-[#FFFFFF]">
        <table className="w-full min-w-[980px] text-left text-xs">
          <thead className="border-b border-[#E3E6DC] bg-[#F8F7F0] text-[11px] font-semibold uppercase tracking-wider text-[#5B655B]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Contact &amp; Sessions</th>
              <th className="px-4 py-3">Active Cart</th>
              <th className="px-4 py-3">Purchases / Orders</th>
              <th className="px-4 py-3">Totals</th>
              <th className="px-4 py-3">Last Activity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E6DC]">
            {filteredCustomers.map((cust) => {
              const isGuest = cust.authProvider === "guest";
              return (
                <tr key={cust.id} className="align-top hover:bg-[#F8F7F0]/60">
                  {/* Column 1: Customer */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      {cust.avatarUrl ? (
                        <img
                          src={cust.avatarUrl}
                          alt={cust.name}
                          className="size-8 shrink-0 rounded-full border border-[#E3E6DC] object-cover"
                        />
                      ) : (
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF] font-bold text-[#202820]">
                          {cust.name.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-[#202820]">{cust.name}</div>
                        <div className="break-all text-[11px] text-[#5B655B]">
                          {isGuest && cust.email.endsWith("@guest.sabireturngifts.local")
                            ? "Guest browser session"
                            : cust.email}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge
                            variant={
                              cust.authProvider === "google"
                                ? "default"
                                : cust.authProvider === "email"
                                  ? "secondary"
                                  : "outline"
                            }
                            className="text-[10px] capitalize"
                          >
                            {cust.authProvider || "email"}
                          </Badge>
                          <span className="text-[10px] text-[#5B655B]">{cust.id}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Contact */}
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#202820]">
                      {cust.phone || "No phone"}
                    </div>
                    <div className="mt-1 text-[11px] text-[#5B655B]">
                      {cust.cartSessionIds.length} session
                      {cust.cartSessionIds.length === 1 ? "" : "s"}
                    </div>
                  </td>

                  {/* Column 3: Active Cart */}
                  <td className="px-4 py-3.5">
                    {cust.activeCart.totalItems === 0 ? (
                      <span className="text-[11px] text-[#5B655B]">Empty cart</span>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 font-semibold text-[#202820]">
                          <span>{cust.activeCart.totalItems} pcs</span>
                          <span>•</span>
                          <span>{formatINR(cust.activeCart.subtotal)}</span>
                        </div>
                        <ul className="space-y-1">
                          {cust.activeCart.items.map((item) => (
                            <li
                              key={item.id}
                              className="rounded border border-[#E3E6DC] bg-[#F8F7F0] px-2 py-1 text-[11px] text-[#4C564C]"
                            >
                              <span className="font-medium text-[#202820]">
                                {item.name}
                              </span>{" "}
                              × {item.quantity} ({formatINR(item.unitPrice * item.quantity)})
                              {item.customisationNote && (
                                <div className="text-[10px] text-[#064E3B]">
                                  Note: {item.customisationNote}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </td>

                  {/* Column 4: Purchases / Orders */}
                  <td className="px-4 py-3.5">
                    {cust.orders.length === 0 ? (
                      <span className="text-[11px] text-[#5B655B]">No purchases yet</span>
                    ) : (
                      <div className="space-y-2">
                        {cust.orders.map((order) => {
                          const key = `${cust.id}:${order.orderId}`;
                          return (
                            <div
                              key={order.orderId}
                              className="rounded-md border border-[#E3E6DC] bg-[#F8F7F0] p-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="font-mono text-[11px] font-bold text-[#202820]">
                                    {order.orderId}
                                  </span>
                                  <span className="ml-1.5 text-[10px] text-[#5B655B]">
                                    {order.source === "whatsapp-checkout"
                                      ? "WhatsApp Order"
                                      : order.source === "combo-builder"
                                        ? "Custom Combo"
                                        : order.source === "whatsapp-inquiry"
                                          ? "WhatsApp Quote"
                                          : "Bulk Inquiry"}
                                  </span>
                                </div>
                                <select
                                  value={order.status}
                                  disabled={updatingOrderKey === key}
                                  onChange={(e) =>
                                    void handleStatusChange(
                                      cust.id,
                                      order.orderId,
                                      e.target.value as CustomerOrderRecord["status"]
                                    )
                                  }
                                  className="h-7 rounded border border-[#E3E6DC] bg-[#FFFFFF] px-2 text-[11px] font-semibold text-[#202820]"
                                >
                                  <option value="received">Received</option>
                                  <option value="quoted">Quoted</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="completed">Completed</option>
                                </select>
                              </div>

                              {order.occasion && (
                                <div className="mt-1 text-[11px] font-medium text-[#202820]">
                                  Occasion: {order.occasion} ({order.estimatedQuantity} pcs)
                                </div>
                              )}

                              {order.items.length > 0 && (
                                <div className="mt-1 space-y-0.5 text-[11px] text-[#5B655B]">
                                  {order.items.map((it, idx) => (
                                    <div key={`${order.orderId}-${idx}`}>
                                      {it.name} × {it.quantity} ({formatINR(it.lineTotal)})
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold text-[#202820]">
                                <span>
                                  {order.totalAmount > 0
                                    ? formatINR(order.totalAmount)
                                    : `${order.estimatedQuantity} pcs`}
                                </span>
                                <span className="font-normal text-[#5B655B]">
                                  {new Date(order.createdAt).toLocaleString("en-IN", {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  })}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>

                  {/* Column 5: Totals */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="font-heading text-sm font-bold text-[#202820]">
                      {formatINR(cust.totalPurchasedValue)}
                    </div>
                    <div className="text-[11px] text-[#5B655B]">
                      {cust.totalOrdersCount} order{cust.totalOrdersCount === 1 ? "" : "s"}
                    </div>
                  </td>

                  {/* Column 6: Last Activity */}
                  <td className="px-4 py-3.5 whitespace-nowrap text-[11px] text-[#5B655B]">
                    {new Date(cust.lastActivityAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              );
            })}
            {filteredCustomers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#5B655B]">
                  No customer records match this filter yet. Cart activity and purchases
                  will appear here automatically.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
