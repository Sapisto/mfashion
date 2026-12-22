import { db } from "@/lib/db";
import { initializeTransaction, generateReference, toKobo } from "@/lib/paystack";
import { sendOrderEmails } from "@/lib/email";
import { getShippingFee } from "@/lib/shipping";
import { getSalePrice, getBasePrice } from "@/lib/pricing";
import { normalizeLabel } from "@/lib/sizes";

export class OrderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderError";
  }
}

interface CartItem {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
}

interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  notes?: string;
  items: CartItem[];
}

export async function createOrder(input: CreateOrderInput, appUrl: string) {
  const { customerName, customerEmail, customerPhone, address, city, state, notes, items } = input;

  const productIds = items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { sizeOptions: true },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  const verifiedItems: {
    productId: string; quantity: number; size?: string | null;
    color?: string | null; price: number; productName: string; productImage?: string | null;
  }[] = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) throw new OrderError("Product is no longer available");

    // Products with sizes are priced and stocked per size
    let size: (typeof product.sizeOptions)[number] | undefined;
    if (product.sizeOptions.length > 0) {
      const wanted = item.size ? normalizeLabel(item.size) : "";
      size = product.sizeOptions.find((s) => s.label === wanted);
      if (!size) throw new OrderError(`Please choose a size for ${product.name}`);
    }

    const available = size ? size.stock : product.stock;
    if (available < item.quantity) {
      const what = size ? `${product.name} (size ${size.label})` : product.name;
      throw new OrderError(
        available > 0 ? `Only ${available} unit(s) of ${what} in stock` : `${what} is sold out`
      );
    }

    const unitPrice = getSalePrice({
      price: getBasePrice(product, size),
      discountPercent: product.discountPercent,
    });
    subtotal += unitPrice * item.quantity;
    verifiedItems.push({
      productId: product.id,
      quantity: item.quantity,
      size: size?.label ?? item.size ?? null,
      color: item.color ?? null,
      price: unitPrice,
      productName: product.name,
      productImage: product.images[0] ?? null,
    });
  }

  const shippingFee = getShippingFee(state ?? "", subtotal);
  const total = subtotal + shippingFee;

  const order = await db.order.create({
    data: {
      customerName, customerEmail, customerPhone,
      address, city, state, notes, total,
      items: { create: verifiedItems },
    },
  });

  const reference = generateReference(order.id);
  await db.order.update({ where: { id: order.id }, data: { paymentRef: reference } });

  const paystack = await initializeTransaction({
    email: customerEmail,
    amount: toKobo(total),
    reference,
    callback_url: `${appUrl}/checkout/verify?reference=${reference}`,
    metadata: { order_id: order.id, customer_name: customerName, customer_phone: customerPhone },
  });

  sendOrderEmails({
    orderId: order.id, customerName, customerEmail, customerPhone,
    address, city, state, total, notes: notes ?? null,
    items: verifiedItems,
  });

  return { orderId: order.id, authorizationUrl: paystack.data.authorization_url };
}

/**
 * Mark an order paid and take its items out of stock — exactly once.
 * Both the Paystack webhook and the /checkout/verify page call this; the
 * conditional update means only the first caller decrements stock, so
 * refreshes and webhook retries can't reduce stock again.
 */
export async function markOrderPaid(reference: string) {
  const { count } = await db.order.updateMany({
    where: { paymentRef: reference, paymentStatus: { not: "PAID" } },
    data: { paymentStatus: "PAID", status: "PROCESSING" },
  });

  const order = await db.order.findUnique({
    where: { paymentRef: reference },
    include: { items: true },
  });

  if (count > 0 && order) {
    await Promise.all(
      order.items.map(async (item) => {
        await db.product
          .update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } })
          .catch(() => null); // product may have been deleted
        if (item.size) {
          await db.productSize
            .updateMany({
              where: { productId: item.productId, label: item.size },
              data: { stock: { decrement: item.quantity } },
            })
            .catch(() => null);
        }
      })
    );
  }

  return order;
}
