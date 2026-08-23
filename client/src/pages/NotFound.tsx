import { StoreLayout } from "@/components/storefront/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";

export default function NotFound() {
  const { language } = useLanguage();
  const ar = language === "ar";
  return <StoreLayout><section className="section"><div className="shell"><div className="empty-state"><div className="empty-mark">!</div><h1>{ar ? <>اتجاه<br />خاطئ.</> : <>WRONG<br />TURN.</>}</h1><p>{ar ? "الصفحة التي تريدها غير موجودة هنا." : "The page you wanted is not here."}</p><Link href="/" className="pop-button">{ar ? "العودة للرئيسية" : "Back to start"}</Link></div></div></section></StoreLayout>;
}

