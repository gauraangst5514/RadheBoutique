/** The shopping events the store records. Shared by browser and server. */
export const EVENT_TYPES = [
  "page_view",
  "product_view",
  "wishlist_add",
  "wishlist_remove",
  "cart_add",
  "cart_remove",
  "whatsapp_product", // "Order on WhatsApp" on a product page
  "tryon_open",
  "restock_request",
  "checkout_field", // detail = field name only, never what was typed
  "checkout_submit",
  "checkout_error",
  "order_placed",
  "search", // detail = what was searched
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface StoreEvent {
  ts: string;
  visitor: string;
  session: string;
  type: EventType;
  path: string;
  productId?: string | null;
  detail?: string | null;
  source?: string | null;
  device?: string | null;
}
