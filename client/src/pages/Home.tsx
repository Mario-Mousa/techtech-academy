import { CourseCard, DiplomaCard, InlineLink } from "@/components/storefront/Cards";
import { StoreLayout } from "@/components/storefront/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { categoryOptions, courses, diplomas, localizedCategory } from "@/data/catalog";
import { ArrowRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => { const duration = 720; const started = performance.now(); let frame = 0; const update = (now: number) => { const progress = Math.min((now - started) / duration, 1); setCount(Math.round(value * (1 - (1 - progress) ** 3))); if (progress < 1) frame = requestAnimationFrame(update); }; frame = requestAnimationFrame(update); return () => cancelAnimationFrame(frame); }, [value]);
  return <>{count}{suffix}</>;
}

function SplitHeading({ value }: { value: string }) { return <>{value.split("|").map((line, index) => <>{index > 0 && <br />}{line}</>)}</>; }

export default function Home() {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [diplomaId, setDiplomaId] = useState("all");
  const [price, setPrice] = useState("all");
  const courseLessons = courses.reduce((total, course) => total + course.lessons, 0);
  const visibleCourses = useMemo(() => courses.filter((course) => {
    const includesQuery = `${course.title} ${course.arabicTitle} ${course.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All" || course.category === category;
    const matchesDiploma = diplomaId === "all" || course.diplomaId === diplomaId;
    const matchesPrice = price === "all" || (price === "under-800" ? course.price < 800 : price === "800-1200" ? course.price >= 800 && course.price <= 1200 : course.price > 1200);
    return includesQuery && matchesCategory && matchesDiploma && matchesPrice;
  }), [category, diplomaId, price, query]);

  return <StoreLayout>
    <section className="hero"><div className="shell hero-grid"><div><span className="hero-kicker">{t("home.kicker")}</span><h1><SplitHeading value={t("home.title")} /></h1><p className="hero-copy">{t("home.copy")}</p><div className="button-row"><Link href="/diplomas" className="pop-button">{t("home.diplomas")} <ArrowRight size={18} /></Link><Link href="/courses" className="pop-button secondary">{t("home.courses")}</Link></div></div><div className="hero-art" aria-hidden="true"><div className="hero-orbit">{language === "ar" ? "ابنِ|بجرأة" : "BUILD|LOUD"}</div><div className="hero-ticket"><span className="ticket-tag">{t("home.path")}</span><h2>{language === "ar" ? "فل ستاك|لانش" : "FULL STACK|LAUNCH"}</h2></div></div></div></section>
    <section className="stats-band"><div className="shell stats-grid"><div className="stat"><strong><CountUp value={diplomas.length} /></strong><span>{t("home.diplomaPaths")}</span></div><div className="stat"><strong><CountUp value={courses.length} /></strong><span>{t("home.focusedCourses")}</span></div><div className="stat"><strong><CountUp value={courseLessons} /></strong><span>{t("home.lessons")}</span></div><div className="stat"><strong><CountUp value={100} suffix="%" /></strong><span>{t("home.project")}</span></div></div></section>
    <section className="section"><div className="shell"><div className="section-heading"><div><span className="eyebrow">{t("home.goBigger")}</span><h2><SplitHeading value={t("home.diplomaHeading")} /></h2><p>{t("home.diplomaCopy")}</p></div><InlineLink href="/diplomas">{t("home.seeDiplomas")}</InlineLink></div><div className="product-grid diplomas">{diplomas.map((diploma) => <DiplomaCard key={diploma.id} diploma={diploma} />)}</div></div></section>
    <section className="section tint"><div className="shell"><div className="section-heading"><div><span className="eyebrow">{t("home.findSkill")}</span><h2><SplitHeading value={t("home.courseHeading")} /></h2><p>{t("home.courseCopy")}</p></div><InlineLink href="/courses">{t("home.openCatalog")}</InlineLink></div><div className="filter-panel" aria-label={language === "ar" ? "تصفية الكورسات" : "Filter courses"}><label className="search-label"><Search size={16} /><input className="search-field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("home.search")} /></label><select className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>{categoryOptions().map((item) => <option key={item}>{localizedCategory(item, language)}</option>)}</select><select className="filter-select" value={diplomaId} onChange={(event) => setDiplomaId(event.target.value)}><option value="all">{t("home.allDiplomas")}</option>{diplomas.map((diploma) => <option value={diploma.id} key={diploma.id}>{language === "ar" ? diploma.arabicTitle : diploma.title}</option>)}</select><select className="filter-select" value={price} onChange={(event) => setPrice(event.target.value)}><option value="all">{t("home.anyPrice")}</option><option value="under-800">{t("home.under")}</option><option value="800-1200">{language === "ar" ? "٨٠٠–١٢٠٠ جنيه" : "EGP 800–1,200"}</option><option value="above-1200">{t("home.above")}</option></select></div><div className="product-grid" style={{ marginTop: 28 }}>{visibleCourses.slice(0, 6).map((course) => <CourseCard key={course.id} course={course} />)}</div>{visibleCourses.length === 0 && <p className="no-results">{t("home.noResults")}</p>}</div></section>
    <section className="section yellow"><div className="shell"><div className="section-heading"><div><span className="eyebrow">{t("home.startNext")}</span><h2><SplitHeading value={t("home.nextHeading")} /></h2><p>{t("home.nextCopy")}</p></div><Link className="pop-button teal" href="/register">{t("home.createAccount")} <ArrowRight size={18} /></Link></div></div></section>
  </StoreLayout>;
}
