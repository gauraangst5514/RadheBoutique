import type { StoreEvent } from "@/lib/events";
import type { Coupon, Review, Order, Product, RestockRequest, Variant } from "@/lib/types";
import type { CategorySlug } from "@/config/store";

export interface StockLine {
  variantId: string;
  qty: number;
}

export interface NewProductInput {
  name: string;
  slug: string;
  category: CategorySlug;
  price: number;
  mrp?: number | null;
  description: string;
  tags: string[];
  images: Product["images"];
  variants: Omit<Variant, "id">[];
  tryOn: Product["tryOn"];
  tryOnImage?: string | null;
  featured: boolean;
}

export interface ProductPatch {
  name?: string;
  price?: number;
  mrp?: number | null;
  description?: string;
  active?: boolean;
  featured?: boolean;
  tags?: string[];
  images?: Product["images"];
  variants?: { id: string; stock: number }[];
}

export interface Repo {
  readonly kind: "supabase" | "local";
  listProducts(opts?: { category?: CategorySlug; includeInactive?: boolean; featured?: boolean }): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  createProduct(input: NewProductInput): Promise<Product>;
  updateProduct(id: string, patch: ProductPatch): Promise<Product | null>;

  createOrder(order: Omit<Order, "id" | "number" | "createdAt">): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  getOrderByRazorpayId(rzpOrderId: string): Promise<Order | null>;
  listOrders(limit?: number): Promise<Order[]>;
  updateOrder(id: string, patch: Partial<Pick<Order, "status" | "razorpayPaymentId" | "stockApplied" | "note">>): Promise<Order | null>;

  /** Atomically take stock for every line, or nothing at all. */
  takeStock(lines: StockLine[]): Promise<{ ok: true } | { ok: false; variantId: string }>;
  /** Put stock back (cancelled orders). */
  returnStock(lines: StockLine[]): Promise<void>;

  addRestockRequest(req: Omit<RestockRequest, "id" | "createdAt">): Promise<void>;
  listRestockRequests(): Promise<RestockRequest[]>;

  listCoupons(): Promise<Coupon[]>;
  getCoupon(code: string): Promise<Coupon | null>;
  createCoupon(coupon: Coupon): Promise<void>;
  /** Insert many codes at once (a printed-voucher batch). */
  createCoupons(coupons: Coupon[]): Promise<void>;
  setBatchActive(batch: string, active: boolean): Promise<void>;
  /** Uses per code, counted the same way as couponUses, in one query. */
  couponUseCounts(): Promise<Record<string, number>>;
  setCouponActive(code: string, active: boolean): Promise<void>;
  /** Phone numbers of the (not cancelled) orders that used this code, one per order. */
  couponUses(code: string): Promise<string[]>;

  /** Newest first. */
  listReviews(opts?: { productId?: string; includeHidden?: boolean }): Promise<Review[]>;
  addReview(review: Omit<Review, "id" | "createdAt" | "hidden">): Promise<void>;
  setReviewHidden(id: string, hidden: boolean): Promise<void>;

  /** Numbers blocked from posting reviews. */
  listReviewBans(): Promise<string[]>;
  /** Banning also hides everything that number has posted. Unbanning leaves those hidden. */
  setReviewBan(phone: string, banned: boolean): Promise<void>;

  /** Connection keys of wrong admin password tries since `since`. */
  listLoginFails(since: string): Promise<string[]>;
  addLoginFail(key: string): Promise<void>;

  addEvent(event: StoreEvent): Promise<void>;
  /** Events from `since` on, newest first. `truncated` when there were too many to read. */
  listEvents(since: string): Promise<{ events: StoreEvent[]; truncated: boolean }>;

  /** Store an uploaded image and return its public URL. */
  saveImage(file: { name: string; type: string; bytes: Uint8Array }): Promise<string>;
  /** Delete an image this store saved. Any other URL is ignored. */
  deleteImage(url: string): Promise<void>;
}

export function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RB-${ymd}-${rand}`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
