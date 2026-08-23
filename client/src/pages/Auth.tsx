import { StoreLayout } from "@/components/storefront/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [missingAccount, setMissingAccount] = useState(false);
  const { language, t } = useLanguage();
  const accountError = (error: { data?: { code?: string } | null; message: string }) => {
    if (language !== "ar") return error.message;
    if (error.data?.code === "NOT_FOUND") return "لا يوجد حساب بهذا البريد الإلكتروني. أنشئ حسابًا أولًا.";
    if (error.data?.code === "UNAUTHORIZED") return "كلمة المرور غير صحيحة.";
    if (error.data?.code === "CONFLICT") return error.message.includes("reserved") ? "هذا البريد مخصص لتسجيل دخول المدير." : "يوجد حساب بالفعل بهذا البريد الإلكتروني. سجّل الدخول.";
    return "تعذر إتمام الطلب الآن. حاول مرة أخرى.";
  };
  const utils = trpc.useUtils();
  const register = trpc.accountAuth.register.useMutation({
    onSuccess: async (result) => { await utils.accountAuth.me.invalidate(); toast.success(language === "ar" ? "تم إنشاء حسابك وتسجيل دخولك بنجاح." : "Your account is ready and you are signed in."); navigate(result.destination); },
    onError: (error) => toast.error(accountError(error)),
  });
  const login = trpc.accountAuth.login.useMutation({
    onSuccess: async (result) => { await utils.accountAuth.me.invalidate(); toast.success(result.account.role === "admin" ? (language === "ar" ? "تم منحك صلاحية الإدارة." : "Administrator access granted.") : (language === "ar" ? "مرحبًا بعودتك." : "Welcome back.")); navigate(result.destination); },
    onError: (error) => { setMissingAccount(error.data?.code === "NOT_FOUND"); toast.error(accountError(error)); },
  });
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setMissingAccount(false);
    if (isRegister) register.mutate({ name, email, password }); else login.mutate({ email, password });
  };
  const pending = register.isPending || login.isPending;
  const asideTitle = isRegister ? (language === "ar" ? "ابنِ خطوتك|القادمة." : "BUILD YOUR NEXT MOVE.") : (language === "ar" ? "مرحبًا بعودتك|يا مطوّر." : "WELCOME BACK, BUILDER.");
  const asideCopy = isRegister ? (language === "ar" ? "أنشئ حساب Tech&Tech ببريدك وكلمة مرور آمنة، ثم سيكون لديك مكانك الخاص للتعلّم." : "Create your Tech&Tech account with your email and a secure password. You will then have your own learning home.") : (language === "ar" ? "استخدم البريد وكلمة المرور اللذين سجلت بهما. يتم التحقق من صلاحية الأدمن تلقائيًا من نفس النموذج." : "Use the same email and password you registered with. Administrator access is detected automatically from this ordinary sign-in form.");
  return <StoreLayout hideFooter><section className="auth-page"><div className="auth-aside"><div className="big-star">✦</div><h1>{asideTitle.split("|").map((line, index) => <>{index > 0 && <br />}{line}</>)}</h1><p>{asideCopy}</p></div><div className="auth-panel"><form className="auth-card" onSubmit={submit}><span className="eyebrow">{t(isRegister ? "auth.registerLabel" : "auth.loginLabel")}</span><h1>{t(isRegister ? "auth.register" : "auth.signIn")}</h1><p>{t(isRegister ? "auth.registerCopy" : "auth.loginCopy")}</p>{isRegister && <label className="auth-label" htmlFor="account-name">{t("auth.name")}</label>}{isRegister && <input id="account-name" className="form-field" value={name} onChange={(event) => setName(event.target.value)} placeholder={t("auth.namePlaceholder")} autoComplete="name" required />}<label className="auth-label" htmlFor="account-email">{t("auth.email")}</label><input id="account-email" className="form-field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /><label className="auth-label" htmlFor="account-password">{t("auth.password")}</label><input id="account-password" className="form-field" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t("auth.passwordPlaceholder")} autoComplete={isRegister ? "new-password" : "current-password"} required /><button className="oauth-button" disabled={pending}>{isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}{pending ? t("auth.wait") : isRegister ? t("auth.create") : t("auth.login")}</button>{missingAccount && <div className="account-missing-note">{t("auth.missing")} <Link href="/register">{t("auth.create")}</Link></div>}<small>{t("auth.terms")} <Link href="/terms">{language === "ar" ? "الشروط" : "Terms"}</Link> {language === "ar" ? "و" : "and"} <Link href="/privacy">{language === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}</Link>.</small><p className="auth-switch">{t(isRegister ? "auth.already" : "auth.new")} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? t("auth.login") : t("auth.createOne")}</Link></p></form></div></section></StoreLayout>;
}
