import { DiplomaCard } from "@/components/storefront/Cards";
import { StoreLayout } from "@/components/storefront/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { categoryOptions, diplomas, localizedCategory } from "@/data/catalog";
import { useState } from "react";

export default function Diplomas() {
  const { language } = useLanguage();
  const [active, setActive] = useState("All");
  const available = active === "All" ? diplomas : diplomas.filter((diploma) => diploma.category === active);
  const ar = language === "ar";
  return <StoreLayout><section className="page-hero pink"><div className="shell"><span className="eyebrow">{ar ? "مسار واحد، نتيجة أكبر" : "One path, bigger result"}</span><h1>{ar ? <>اختر<br />دبلومتك.</> : <>CHOOSE YOUR<br />DIPLOMA.</>}</h1><p>{ar ? "تعمق عبر مجموعة منظمة من الكورسات المبنية حول اتجاه عملي واحد." : "Go deep with a structured set of courses built around a single practical direction."}</p><div className="filter-chips">{categoryOptions().map((category) => <button key={category} className={`filter-chip ${active === category ? "active" : ""}`} onClick={() => setActive(category)}>{localizedCategory(category, language)}</button>)}</div></div></section><section className="section"><div className="shell"><div className="product-grid diplomas">{available.map((diploma) => <DiplomaCard key={diploma.id} diploma={diploma} />)}</div></div></section></StoreLayout>;
}
