import { Course, Diploma, courses, diplomaForCourse, localizedCategory, localizedDescription, localizedDuration, localizedLevel } from "@/data/catalog";
import { useCart } from "@/contexts/CartContext";
import { usePurchaseAvailability } from "@/hooks/usePurchaseAvailability";
import { useLanguage } from "@/contexts/LanguageContext";
import { discountPercent, formatPrice } from "@/lib/commerce";
import { ArrowUpRight, Check, Clock3, Layers3, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

function AddButton({ id, kind, title, icon, accent, price }: { id: string; kind: "course" | "diploma"; title: string; icon: string; accent: string; price: number }) {
  const { addItem, hasItem } = useCart();
  const { language } = useLanguage();
  const inCart = hasItem(id, kind);
  const { purchase, isLoading } = usePurchaseAvailability(id);
  const unavailable = isLoading || Boolean(purchase) || inCart;
  const label = isLoading ? (language === "ar" ? "جارٍ فحص الوصول…" : "Checking access…") : purchase ? (purchase.status === "paid" ? (language === "ar" ? "تملكه بالفعل" : "Already owned") : (language === "ar" ? "الدفع قيد التنفيذ" : "Checkout in progress")) : inCart ? (language === "ar" ? "موجود في السلة" : "Already in cart") : (language === "ar" ? "أضف إلى السلة" : "Add to cart");
  return <button className="add-button" disabled={unavailable} onClick={(event) => { event.preventDefault(); event.stopPropagation(); if (unavailable) return; addItem({ id, kind, title, icon, accent, price }); toast.success(language === "ar" ? "تمت الإضافة إلى السلة." : "Added to your cart."); }}><ShoppingBag size={17} /> {label}</button>;
}

export function Price({ price, originalPrice }: { price: number; originalPrice?: number }) {
  const { language } = useLanguage();
  const discount = discountPercent(price, originalPrice);
  return <div className="price-stack"><strong>{formatPrice(price)}</strong>{originalPrice && <span>{formatPrice(originalPrice)}</span>}{discount && <em>{language === "ar" ? `وفّر ${discount}%` : `Save ${discount}%`}</em>}</div>;
}

export function DiplomaCard({ diploma }: { diploma: Diploma }) {
  const { language } = useLanguage();
  const courseCount = courses.filter((course) => course.diplomaId === diploma.id).length;
  return <Link href={`/diplomas/${diploma.slug}`} className={`product-card diploma-card accent-${diploma.accent}`}>
    <div className="product-symbol"><span>{diploma.icon}</span><span className="burst">✦</span></div>
    <div className="card-copy"><div className="eyebrow-row"><span>{localizedCategory(diploma.category, language)}</span><span>{courseCount} {language === "ar" ? "كورسات" : "courses"}</span></div><h3>{language === "ar" ? diploma.arabicTitle : diploma.title}</h3><p>{localizedDescription(diploma, language)}</p><RatingState rating={diploma.verifiedRating} /></div>
    <div className="card-bottom"><Price price={diploma.price} originalPrice={diploma.originalPrice} /><AddButton id={diploma.id} kind="diploma" title={diploma.title} icon={diploma.icon} accent={diploma.accent} price={diploma.price} /></div>
  </Link>;
}

function RatingState({ rating }: { rating?: { average: number; reviewCount: number } }) {
  const { language } = useLanguage();
  if (!rating) return <div className="rating-state">{language === "ar" ? "التقييم بانتظار مراجعات موثقة" : "Student rating pending verified feedback"}</div>;
  return <div className="rating-state rated">★ {rating.average.toFixed(1)} {language === "ar" ? `من ${rating.reviewCount} متعلم موثّق` : `from ${rating.reviewCount} verified learners`}</div>;
}

export function CourseCard({ course }: { course: Course }) {
  const { language } = useLanguage();
  const diploma = diplomaForCourse(course);
  return <Link href={`/courses/${course.slug}`} className={`product-card course-card accent-${course.accent}`}>
    <div className="course-top"><div className="product-symbol"><span>{course.icon}</span></div><span className="level-chip">{localizedLevel(course.level, language)}</span></div>
    <div className="card-copy"><div className="eyebrow-row"><span>{localizedCategory(course.category, language)}</span><span>{course.lessons} {language === "ar" ? "دروس" : "lessons"}</span></div><h3>{language === "ar" ? course.arabicTitle : course.title}</h3><p>{localizedDescription(course, language)}</p><RatingState rating={course.verifiedRating} /></div>
    <div className="course-meta"><span><Clock3 size={15} /> {localizedDuration(course.duration, language)}</span><span><Layers3 size={15} /> {diploma ? (language === "ar" ? diploma.arabicTitle : diploma.title) : (language === "ar" ? "كورس مستقل" : "Standalone")}</span></div>
    <div className="card-bottom"><Price price={course.price} originalPrice={course.originalPrice} /><AddButton id={course.id} kind="course" title={course.title} icon={course.icon} accent={course.accent} price={course.price} /></div>
  </Link>;
}

export type ManagedPublicCourse = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string | null;
  duration: string | null;
  lessonCount: number;
  accent: string | null;
  price: number;
  originalPrice: number | null;
};

export function ManagedCourseCard({ course }: { course: ManagedPublicCourse }) {
  const { language } = useLanguage();
  const accent = ["pink", "teal", "yellow", "purple"].includes(course.accent ?? "") ? course.accent! : "pink";
  return <Link href={`/courses/${course.slug}`} className={`product-card course-card accent-${accent}`}>
    <div className="course-top"><div className="product-symbol"><span>✦</span></div><span className="level-chip">{language === "ar" ? "جديد" : "New"}</span></div>
    <div className="card-copy"><div className="eyebrow-row"><span>{course.category}</span><span>{course.lessonCount} {language === "ar" ? "دروس" : "lessons"}</span></div><h3>{course.title}</h3><p>{course.description ?? (language === "ar" ? "كورس عملي جديد في كتالوج Tech&Tech." : "A new focused course in the Tech&Tech catalogue.")}</p><div className="rating-state">{language === "ar" ? "التقييم بانتظار مراجعات موثقة" : "Student rating pending verified feedback"}</div></div>
    <div className="course-meta"><span><Clock3 size={15} /> {course.duration ?? (language === "ar" ? "تعلم ذاتي" : "Self-paced")}</span><span><Layers3 size={15} /> {language === "ar" ? "كورس مستقل" : "Standalone course"}</span></div>
    <div className="card-bottom"><Price price={course.price} originalPrice={course.originalPrice ?? undefined} /><AddButton id={course.id} kind="course" title={course.title} icon="✦" accent={accent} price={course.price} /></div>
  </Link>;
}

export function InlineLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="inline-link">{children}<ArrowUpRight size={16} /></Link>;
}

export function PerkList({ items }: { items: string[] }) {
  return <ul className="perk-list">{items.map((item) => <li key={item}><Check size={18} />{item}</li>)}</ul>;
}
