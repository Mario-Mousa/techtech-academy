import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { ChevronDown, LogIn, LogOut, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { ReactNode, useState } from "react";

const navItems = [
  { label: "nav.start", href: "/" },
  { label: "nav.diplomas", href: "/diplomas" },
  { label: "nav.courses", href: "/courses" },
  { label: "nav.about", href: "/about" },
  { label: "nav.support", href: "/contact" },
];

function Mark() {
  return <span className="brand-mark" aria-hidden="true">T!</span>;
}

function ShieldBadge() {
  return <span className="header-admin-mark">✦</span>;
}

export function StoreHeader() {
  const [location] = useLocation();
  const [, navigate] = useLocation();
  const { itemCount } = useCart();
  const account = trpc.accountAuth.me.useQuery();
  const utils = trpc.useUtils();
  const logout = trpc.accountAuth.logout.useMutation({ onSuccess: () => utils.accountAuth.me.invalidate() });
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { t, toggleLanguage } = useLanguage();

  const leave = () => {
    logout.mutate();
    setProfileOpen(false);
    navigate("/");
  };

  return (
    <>
      <div className="announcement" aria-label="Store announcement">
        <div className="announcement-track"><span>{t("announcement.one")}</span><span>•</span><span>{t("announcement.two")}</span><span>•</span><span>{t("announcement.three")}</span><span>•</span><span>{t("announcement.one")}</span></div>
      </div>
      <header className="site-header">
        <div className="shell nav-shell">
          <Link href="/" className="brand" aria-label="Tech and Tech home"><Mark /><span>TECH<span>&</span>TECH</span></Link>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => <Link key={item.href} href={item.href} className={location === item.href ? "active" : ""}>{t(item.label)}</Link>)}
          </nav>
          <div className="nav-actions">
            <button className="language-toggle" onClick={toggleLanguage} aria-label="Change language">{t("nav.language")}</button>
            <Link href="/cart" className="cart-button" aria-label={`${t("nav.cart")}, ${itemCount}`}><ShoppingBag size={20} /><span className="cart-label">{t("nav.cart")}</span>{itemCount > 0 && <b>{itemCount}</b>}</Link>
            {account.data?.role === "admin" ? <Link href="/admin" className="admin-nav-link"><ShieldBadge /> {t("nav.admin")}</Link> : account.data ? (
              <div className="profile-wrap">
                <button className="profile-button" onClick={() => setProfileOpen((open) => !open)}><span>{account.data.name?.slice(0, 1).toUpperCase() ?? "U"}</span><ChevronDown size={16} /></button>
                {profileOpen && <div className="profile-menu"><p>{t("nav.signedIn")} <strong>{account.data.name ?? "Learner"}</strong></p><Link href="/account" onClick={() => setProfileOpen(false)}><UserRound size={16} /> {t("nav.myLearning")}</Link><button onClick={leave}><LogOut size={16} /> {t("nav.signOut")}</button></div>}
              </div>
            ) : <Link href="/login" className="nav-login"><LogIn size={18} /> {t("nav.signIn")}</Link>}
            <button className="mobile-menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.map((item) => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{t(item.label)}</Link>)}</nav>}
      </header>
    </>
  );
}

export function StoreFooter() {
  const { t } = useLanguage();
  return <footer className="site-footer">
    <div className="shell footer-grid">
      <div><div className="brand footer-brand"><Mark /><span>TECH<span>&</span>TECH</span></div><p>{t("footer.description")}</p></div>
      <div><h3>{t("footer.learn")}</h3><Link href="/diplomas">{t("nav.diplomas")}</Link><Link href="/courses">{t("nav.courses")}</Link><Link href="/faq">FAQ</Link></div>
      <div><h3>{t("footer.company")}</h3><Link href="/about">{t("nav.about")}</Link><Link href="/contact">{t("nav.support")}</Link><Link href="/privacy">Privacy</Link></div>
      <div><h3>{t("footer.staySharp")}</h3><p>{t("footer.news")}</p><Link className="footer-cta" href="/register">{t("footer.create")}</Link></div>
    </div>
    <div className="shell footer-bottom"><span>© {new Date().getFullYear()} Tech&Tech Academy.</span><span>{t("footer.made")}</span></div>
  </footer>;
}

export function StoreLayout({ children, hideFooter = false }: { children: ReactNode; hideFooter?: boolean }) {
  return <div className="store-app"><StoreHeader /><main>{children}</main>{!hideFooter && <StoreFooter />}</div>;
}
