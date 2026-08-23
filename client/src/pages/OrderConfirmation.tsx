import { StoreLayout } from "@/components/storefront/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatPrice } from "@/lib/commerce";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { Link, useRoute } from "wouter";

type StoredOrder = { orderId: string; items: { id: string; title: string; quantity: number; price: number }[]; total: number; placedAt: string };

export default function OrderConfirmation() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [, params] = useRoute("/order/:orderId");
  const order = useMemo<StoredOrder | null>(() => { try { const saved = localStorage.getItem("techtech-last-order"); return saved ? JSON.parse(saved) : null; } catch { return null; } }, []);
  const orderId = order?.orderId ?? params?.orderId ?? "TNT-PENDING";
  return <StoreLayout><section className="shell confirmation"><div className="confirmation-icon">✦</div><h1>{ar ? <>تم<br />الدخول.</> : <>YOU’RE<br />IN.</>}</h1><p>{ar ? "تم إنشاء طلبك التجريبي. رقم التأكيد أدناه تم إنشاؤه من عملية الشراء المكتملة." : "Your demo order has been created. The confirmation number below is generated from your completed checkout."}</p><span className="order-id">{ar ? "الطلب" : "ORDER"} {orderId}</span>{order && <div className="confirmation-card"><h2>{ar ? "تعلمك." : "YOUR LEARNING."}</h2>{order.items.map((item) => <div className="summary-line" key={item.id}><span>{item.title} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity)}</span></div>)}<div className="summary-total"><span>{ar ? "الإجمالي المؤكد" : "Total confirmed"}</span><strong>{formatPrice(order.total)}</strong></div></div>}<Link className="pop-button teal" href="/courses">{ar ? "تابع الاستكشاف" : "Keep exploring"} <ArrowRight size={17} /></Link></section></StoreLayout>;
}
