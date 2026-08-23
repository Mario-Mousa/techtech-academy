import { PerkList, Price } from "@/components/storefront/Cards";
import { StoreLayout } from "@/components/storefront/Layout";
import { courses, diplomas, localizedCatalogText, localizedCategory, localizedDescription, localizedDuration, localizedLevel } from "@/data/catalog";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePurchaseAvailability } from "@/hooks/usePurchaseAvailability";
import { ArrowLeft, Check, Clock3, Layers3, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { toast } from "sonner";

export default function DiplomaDetail() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [, params] = useRoute("/diplomas/:slug");
  const [, navigate] = useLocation();
  const diploma = diplomas.find((item) => item.slug === params?.slug);
  const [tab, setTab] = useState<"courses" | "outcomes" | "prerequisites">("courses");
  const { addItem, hasItem } = useCart();
  const { purchase: priorPurchase, isLoading: ownershipLoading } = usePurchaseAvailability(diploma?.id ?? "");
  if (!diploma) return <StoreLayout><section className="section"><div className="shell"><div className="empty-state"><div className="empty-mark">?</div><h1>{ar ? "غير موجود." : "NOT FOUND."}</h1><p>{ar ? "هذه الدبلومة غير موجودة في الكتالوج." : "That diploma is not in the catalog."}</p><Link className="pop-button" href="/diplomas">{ar ? "العودة إلى الدبلومات" : "Back to diplomas"}</Link></div></div></section></StoreLayout>;
  const includedCourses = courses.filter((course) => course.diplomaId === diploma.id);
  const inCart = hasItem(diploma.id, "diploma");
  const unavailable = ownershipLoading || Boolean(priorPurchase) || inCart;
  const purchase = () => { if (unavailable) return; addItem({ id: diploma.id, kind: "diploma", title: diploma.title, icon: diploma.icon, accent: diploma.accent, price: diploma.price }); toast.success(ar ? "تمت إضافة الدبلومة إلى السلة." : "Diploma added to your cart."); navigate("/cart"); };
  const purchaseLabel = ownershipLoading ? (ar ? "جارٍ فحص الوصول…" : "Checking access…") : priorPurchase ? (priorPurchase.status === "paid" ? (ar ? "تملكها بالفعل" : "Already owned") : (ar ? "الدفع قيد التنفيذ" : "Checkout in progress")) : inCart ? (ar ? "موجودة في السلة" : "Already in cart") : (ar ? "احصل على الدبلومة" : "Get this diploma");
  return <StoreLayout><section className="detail-hero"><div className="shell"><Link className="back-link" href="/diplomas"><ArrowLeft size={15} /> {ar ? "كل الدبلومات" : "All diplomas"}</Link><div className="detail-grid"><div className="detail-main"><div className={`detail-mark ${diploma.accent}`}>{diploma.icon}</div><span className="eyebrow">{localizedCategory(diploma.category, language)} • {includedCourses.length} {ar ? "كورسات" : "courses"}</span><h1>{ar ? diploma.arabicTitle : diploma.title}</h1><p>{localizedDescription(diploma, language)}</p><div className="detail-facts"><span><Clock3 size={15} /> {localizedDuration(diploma.duration, language)}</span><span><Layers3 size={15} /> {localizedLevel(diploma.level, language)}</span><span><Check size={15} /> {ar ? "وصول تعليمي مدى الحياة" : "Lifetime learning access"}</span></div></div><aside className="purchase-panel"><h2>{ar ? <>جاهز<br />لخطوة أكبر؟</> : <>READY TO<br />GO BIG?</>}</h2><Price price={diploma.price} originalPrice={diploma.originalPrice} /><button className="pop-button" disabled={unavailable} onClick={purchase}><ShoppingBag size={18} /> {purchaseLabel}</button><Link className="sub-action" href="/cart">{ar ? "عرض السلة وإتمام الشراء" : "View cart and checkout"}</Link><hr /><ul><li><Check size={16} /> {ar ? "كل الكورسات المتضمنة" : "All included courses"}</li><li><Check size={16} /> {ar ? "اتجاه لمشاريع تعليمية" : "Learning project direction"}</li><li><Check size={16} /> {ar ? "مسار شهادة" : "Certificate pathway"}</li></ul></aside></div></div></section><section className="detail-section"><div className="shell"><div className="detail-tabs">{(["courses", "outcomes", "prerequisites"] as const).map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "courses" ? (ar ? "الكورسات المتضمنة" : "Included courses") : item === "outcomes" ? (ar ? "ما ستبنيه" : "What you will build") : (ar ? "قبل أن تبدأ" : "Before you begin")}</button>)}</div>{tab === "courses" && <div className="included-grid">{includedCourses.map((course) => <Link className="mini-course" href={`/courses/${course.slug}`} key={course.id}><b>{course.icon}</b><span>{ar ? course.arabicTitle : course.title}</span></Link>)}</div>}{tab === "outcomes" && <PerkList items={diploma.outcomes.map((item) => localizedCatalogText(item, language))} />}{tab === "prerequisites" && <PerkList items={diploma.prerequisites.map((item) => localizedCatalogText(item, language))} />}</div></section></StoreLayout>;
}
