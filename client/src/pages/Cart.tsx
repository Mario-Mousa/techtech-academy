import { StoreLayout } from "@/components/storefront/Layout";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatPrice } from "@/lib/commerce";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Minus, Trash2 } from "lucide-react";
import { Link } from "wouter";

export default function Cart() {
  const { items, itemCount, subtotal, clearCart, removeItem, updateQuantity } = useCart();
  const { t, language } = useLanguage();
  const account = trpc.accountAuth.me.useQuery();
  const summary = trpc.store.account.summary.useQuery(undefined, { enabled: Boolean(account.data) });
  const ownershipLoading = account.isLoading || Boolean(account.data && summary.isLoading);
  const unavailableItems = items.filter((item) => summary.data?.purchases.some((purchase) => purchase.catalogItemId === item.id));
  if (!items.length) return <StoreLayout><section className="section"><div className="shell"><div className="empty-state"><div className="empty-mark">🛍</div><h1>{language === "ar" ? <>سلتك<br />بانتظارك.</> : <>YOUR CART<br />IS WAITING.</>}</h1><p>{language === "ar" ? "أضف كورسًا أو دبلومة واجعل جلسة التعلم القادمة ذات قيمة حقيقية." : "Add a course or diploma and make your next learning session count."}</p><Link className="pop-button" href="/courses">{language === "ar" ? "تصفح الكورسات" : "Browse courses"} <ArrowRight size={17} /></Link></div></div></section></StoreLayout>;
  const checkoutBlocked = ownershipLoading || unavailableItems.length > 0;
  return <StoreLayout><section className="page-hero yellow"><div className="shell"><span className="eyebrow">{t("cart.eyebrow")}</span><h1>{t("cart.title").split("|").map((line, index) => <>{index > 0 && <br />}{line}</>)}</h1><p>{itemCount} {t("cart.unique")} {language === "ar" ? "جاهز لإتمام الشراء." : "ready for checkout."}</p></div></section><section className="section"><div className="shell cart-layout"><div>{unavailableItems.length > 0 && <div className="demo-order-note"><strong>{t("cart.owned")}</strong> {unavailableItems.map((item) => item.title).join(", ")}. {language === "ar" ? "أزل هذه العناصر قبل إتمام الشراء." : "Remove these items before checkout."}</div>}<div className="cart-items">{items.map((item) => <article className="cart-row" key={`${item.kind}-${item.id}`}><div className="cart-icon">{item.icon}</div><div><h3>{item.title}</h3><p>{item.kind === "diploma" ? (language === "ar" ? "دبلومة" : "DIPLOMA") : (language === "ar" ? "كورس" : "COURSE")} • {t("cart.onePurchase")}</p></div><div className="quantity-control"><button aria-label="Remove from cart" onClick={() => updateQuantity(item.id, item.kind, -1)}><Minus size={14} /></button><span>1</span></div><div><strong>{formatPrice(item.price)}</strong><button className="remove-button" onClick={() => removeItem(item.id, item.kind)}><Trash2 size={12} /> {language === "ar" ? "إزالة" : "Remove"}</button></div></article>)}</div><button className="clear-cart" onClick={clearCart}>{t("cart.clear")}</button></div><aside className="order-summary"><h2>{t("cart.summary").split("|").map((line, index) => <>{index > 0 && <br />}{line}</>)}</h2>{items.map((item) => <div className="summary-line" key={`${item.kind}-${item.id}`}><span>{item.title} × 1</span><span>{formatPrice(item.price)}</span></div>)}<div className="summary-total"><span>{t("cart.total")}</span><strong>{formatPrice(subtotal)}</strong></div>{checkoutBlocked ? <button className="pop-button" disabled>{ownershipLoading ? t("cart.checking") : t("cart.removeOwned")}</button> : <Link className="pop-button" href="/checkout">{t("cart.checkout")} <ArrowRight size={18} /></Link>}<p className="summary-note">{t("cart.note")}</p></aside></div></section></StoreLayout>;
}
