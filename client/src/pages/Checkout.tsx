import { StoreLayout } from "@/components/storefront/Layout";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { createOrderId, formatCardNumber, formatExpiry, formatPrice, PaymentForm, validatePayment } from "@/lib/commerce";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

const initialForm: PaymentForm = { cardholder: "", cardNumber: "", expiry: "", cvc: "" };

function Lines({ text }: { text: string }) { return <>{text.split("|").map((line, index) => <>{index > 0 && <br />}{line}</>)}</>; }

export default function Checkout() {
  const { t, language } = useLanguage();
  const { items, subtotal, clearCart } = useCart();
  const account = trpc.accountAuth.me.useQuery();
  const summary = trpc.store.account.summary.useQuery(undefined, { enabled: Boolean(account.data) });
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<PaymentForm>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof PaymentForm, string>>>({});
  const orderMutation = trpc.store.orders.create.useMutation();
  const isAuthenticated = Boolean(account.data);
  const alreadyPurchased = items.filter((item) => summary.data?.purchases.some((purchase) => purchase.catalogItemId === item.id));
  const ar = language === "ar";

  if (!items.length) return <StoreLayout><section className="section"><div className="shell"><div className="empty-state"><div className="empty-mark">!</div><h1>{ar ? <>لا يوجد شيء<br />لإتمامه.</> : <>NOTHING TO<br />CHECK OUT.</>}</h1><p>{ar ? "تحتاج سلتك إلى كورس أو دبلومة أولًا." : "Your cart needs a course or diploma first."}</p><Link className="pop-button" href="/courses">{ar ? "استكشف الكورسات" : "Explore courses"}</Link></div></div></section></StoreLayout>;

  const pay = async () => {
    if (alreadyPurchased.length) { toast.error(ar ? "أزل العناصر التي تملكها أو حجزتها بالفعل قبل إتمام الشراء." : "Remove the items already owned or reserved by your account before checkout."); return; }
    const validation = validatePayment(form); setErrors(validation); if (Object.keys(validation).length) return;
    let orderId = createOrderId();
    if (isAuthenticated) {
      try { const persisted = await orderMutation.mutateAsync({ items: items.map((item) => ({ id: item.id, kind: item.kind, quantity: 1 as const })) }); orderId = persisted.orderId; if (persisted.reused) toast.info(ar ? "تم فتح طلبك القائم؛ لم يتم إنشاء طلب جديد." : "Your existing checkout was reopened; no second order was created."); }
      catch (error) { toast.error(error instanceof Error ? error.message : (ar ? "تعذر إنشاء الطلب الآن." : "We could not create a new order right now.")); return; }
    } else toast.info(ar ? "تم إنشاء طلب تجريبي محليًا. سجّل دخولك لحفظ الطلب في حسابك." : "Demo order created locally. Sign in before production checkout to save orders to your account.");
    localStorage.setItem("techtech-last-order", JSON.stringify({ orderId, items, total: subtotal, placedAt: new Date().toISOString() })); clearCart(); navigate(`/order/${orderId}`);
  };

  return <StoreLayout><section className="page-hero pink"><div className="shell"><span className="eyebrow">{t("checkout.eyebrow")}</span><h1><Lines text={t("checkout.title")} /></h1><p>{t("checkout.copy")}</p></div></section><section className="section"><div className="shell checkout-layout"><div><div className="checkout-steps"><div className={`checkout-step ${step === 1 ? "active" : ""}`}><b>1</b> {t("checkout.review")}</div><div className={`checkout-step ${step === 2 ? "active" : ""}`}><b>2</b> {t("checkout.payment")}</div><div className="checkout-step"><b>3</b> {t("checkout.confirm")}</div></div><div className="checkout-panel">{alreadyPurchased.length > 0 && <div className="demo-order-note"><strong>{t("checkout.reserved")}</strong> {alreadyPurchased.map((item) => item.title).join(", ")}. {ar ? "أزل هذه العناصر من السلة؛ لا يمكن شراؤها مرتين." : "Remove these items from your cart; they cannot be purchased twice."}</div>}{step === 1 ? <><h2>{t("checkout.lastLook")}</h2><p>{t("checkout.oneTime")}</p><div className="checkout-review">{items.map((item) => <div key={`${item.kind}-${item.id}`}><span>{item.title} × 1</span><strong>{formatPrice(item.price)}</strong></div>)}</div><button className="pop-button" disabled={alreadyPurchased.length > 0} onClick={() => setStep(2)}>{t("checkout.continue")} <ArrowRight size={17} /></button></> : <><h2>{t("checkout.details")}</h2><p><LockKeyhole size={14} style={{ display: "inline", verticalAlign: "-2px" }} /> {t("checkout.demo")}</p>{!isAuthenticated && <p className="demo-order-note">{t("checkout.guest")}</p>}<div className="payment-grid" style={{ marginTop: 18 }}><div className="form-group full"><label htmlFor="cardholder">{t("checkout.cardholder")}</label><input id="cardholder" className="form-field" value={form.cardholder} onChange={(event) => setForm({ ...form, cardholder: event.target.value })} placeholder={ar ? "الاسم على البطاقة" : "Name on card"} />{errors.cardholder && <small>{errors.cardholder}</small>}</div><div className="form-group full"><label htmlFor="cardNumber">{t("checkout.card")}</label><input id="cardNumber" className="form-field" inputMode="numeric" value={form.cardNumber} onChange={(event) => setForm({ ...form, cardNumber: formatCardNumber(event.target.value) })} placeholder="1234 5678 9012 3456" />{errors.cardNumber && <small>{errors.cardNumber}</small>}</div><div className="form-group"><label htmlFor="expiry">{t("checkout.expiry")}</label><input id="expiry" className="form-field" inputMode="numeric" value={form.expiry} onChange={(event) => setForm({ ...form, expiry: formatExpiry(event.target.value) })} placeholder="MM/YY" />{errors.expiry && <small>{errors.expiry}</small>}</div><div className="form-group"><label htmlFor="cvc">{t("checkout.cvc")}</label><input id="cvc" className="form-field" inputMode="numeric" value={form.cvc} onChange={(event) => setForm({ ...form, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="123" />{errors.cvc && <small>{errors.cvc}</small>}</div></div><div className="checkout-actions"><button className="pop-button secondary" onClick={() => setStep(1)}><ArrowLeft size={17} /> {t("checkout.back")}</button><button className="pop-button teal" onClick={pay} disabled={orderMutation.isPending || alreadyPurchased.length > 0}>{orderMutation.isPending ? t("checkout.creating") : t("checkout.confirmPayment")} <ArrowRight size={17} /></button></div></>}</div></div><aside className="order-summary"><h2>{ar ? <>إجمالي<br />طلبك.</> : <>YOUR TOTAL.</>}</h2>{items.map((item) => <div className="summary-line" key={`${item.kind}-${item.id}`}><span>{item.title} × 1</span><span>{formatPrice(item.price)}</span></div>)}<div className="summary-total"><span>{ar ? "الإجمالي" : "Total"}</span><strong>{formatPrice(subtotal)}</strong></div><p className="summary-note">{ar ? "يستخدم هذا المشروع حجزًا من قاعدة البيانات وقيدًا فريدًا لمنع شراء الكورس أو الدبلومة أكثر من مرة لكل متعلم." : "This project uses a database reservation and unique constraint to keep every course or diploma to one purchase per learner."}</p></aside></div></section></StoreLayout>;
}
