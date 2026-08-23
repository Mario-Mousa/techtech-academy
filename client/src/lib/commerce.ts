export const currencyFormatter = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  return currencyFormatter.format(value);
}

export function discountPercent(price: number, originalPrice?: number) {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function createOrderId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).slice(0, 5).toUpperCase();
  return `TNT-${timestamp}-${random}`;
}

export type OrderLine = {
  catalogItemId: string;
  productType: "course" | "diploma";
  title: string;
  unitPrice: number;
  quantity: number;
};

export type CheckoutOrder = {
  orderId: string;
  userId?: number;
  lines: OrderLine[];
  total: number;
  status: "pending_payment" | "paid" | "cancelled";
  createdAt: string;
};

export type ContactEnquiry = {
  id?: string;
  name: string;
  email: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  createdAt: string;
};

export type PaymentForm = {
  cardholder: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
};

export type PaymentErrors = Partial<Record<keyof PaymentForm, string>>;

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function formatCardNumber(value: string) {
  return digitsOnly(value).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function validatePayment(form: PaymentForm): PaymentErrors {
  const errors: PaymentErrors = {};
  if (digitsOnly(form.cardNumber).length !== 16) errors.cardNumber = "Enter a valid 16-digit card number.";
  if (!form.cardholder.trim()) errors.cardholder = "Add the cardholder name.";
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) errors.expiry = "Use MM/YY.";
  if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = "Use the 3 or 4 digits on your card.";
  return errors;
}
