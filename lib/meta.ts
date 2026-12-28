export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

type MetaEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

interface MetaProduct {
  id: string;
  name: string;
  price: number;
}

/** Does nothing on the server or when the pixel isn't loaded, and never throws into the page. */
function track(event: MetaEvent, params?: Record<string, unknown>, eventID?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  try {
    window.fbq("track", event, params ?? {}, eventID ? { eventID } : undefined);
  } catch (err) {
    console.error("Meta pixel error:", err);
  }
}

function productParams(product: MetaProduct) {
  return {
    content_ids: [product.id],
    content_type: "product",
    content_name: product.name,
    value: Number(product.price),
    currency: "EGP",
  };
}

export function trackViewContent(product: MetaProduct) {
  track("ViewContent", productParams(product));
}

export function trackAddToCart(product: MetaProduct, options: { size?: string; color?: string } = {}) {
  track("AddToCart", {
    ...productParams(product),
    contents: [{ id: product.id, quantity: 1, item_price: Number(product.price), ...options }],
  });
}

export function trackInitiateCheckout(product: MetaProduct, quantity = 1) {
  track("InitiateCheckout", {
    ...productParams(product),
    value: Number(product.price) * quantity,
    num_items: quantity,
  });
}

/** eventID identifies the order, so a later server-side Purchase can be de-duplicated against this one. */
export function trackPurchase(
  product: MetaProduct,
  { quantity = 1, shippingFee, eventID }: { quantity?: number; shippingFee: number; eventID?: string }
) {
  track(
    "Purchase",
    {
      ...productParams(product),
      value: Number(product.price) * quantity + shippingFee,
      num_items: quantity,
    },
    eventID
  );
}
