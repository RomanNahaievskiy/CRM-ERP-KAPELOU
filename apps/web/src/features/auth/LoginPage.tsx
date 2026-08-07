import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { confirmPasswordReset, requestPasswordReset } from "../../api/auth";

export function LoginPage({ onLogin }: { onLogin(email: string, password: string): Promise<void> }) {
  const { t, i18n } = useTranslation();
  const resetToken = new URLSearchParams(window.location.search).get("reset_token");
  const [mode, setMode] = useState<"login" | "forgot" | "reset">(resetToken ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const language = i18n.resolvedLanguage?.startsWith("en") ? "en" : "uk";

  const run = async (action: () => Promise<void>) => {
    setError(""); setNotice(""); setSubmitting(true);
    try { await action(); }
    catch (reason) { setError(t(`auth.errors.${reason instanceof Error ? reason.message : "LOGIN_REQUEST_FAILED"}`)); }
    finally { setSubmitting(false); }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "login") void run(() => onLogin(email, password));
    if (mode === "forgot") void run(async () => { await requestPasswordReset(email); setNotice(t("auth.reset.requested")); });
    if (mode === "reset") {
      if (password !== confirmation) { setError(t("auth.errors.PASSWORDS_DO_NOT_MATCH")); return; }
      void run(async () => {
        await confirmPasswordReset(resetToken!, password);
        window.history.replaceState({}, "", window.location.pathname);
        setPassword(""); setConfirmation(""); setMode("login"); setNotice(t("auth.reset.completed"));
      });
    }
  };

  const switchMode = (next: "login" | "forgot") => { setMode(next); setError(""); setNotice(""); };

  return <main className="loginPage">
    <section className="loginBrandPanel"><div className="loginBrand"><span>K</span><strong>KAPELOU</strong></div><div><p>{t("auth.portalLabel")}</p><h1>{t("auth.brandTitle")}</h1><span>{t("auth.brandText")}</span></div><small>Installed Base Management System</small></section>
    <section className="loginFormPanel">
      <button className="loginLanguage" type="button" onClick={() => void i18n.changeLanguage(language === "uk" ? "en" : "uk")}>{language.toUpperCase()}</button>
      <form onSubmit={submit}>
        <div className="loginMark">K</div><p className="loginEyebrow">KAPELOU CUSTOMER PORTAL</p>
        <h2>{t(mode === "login" ? "auth.title" : mode === "forgot" ? "auth.reset.requestTitle" : "auth.reset.confirmTitle")}</h2>
        <span className="loginIntro">{t(mode === "login" ? "auth.subtitle" : mode === "forgot" ? "auth.reset.requestSubtitle" : "auth.reset.confirmSubtitle")}</span>
        {mode !== "reset" && <label>{t("auth.email")}<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="username" required placeholder="name@company.com" /></label>}
        {mode !== "forgot" && <label>{t(mode === "reset" ? "auth.reset.newPassword" : "auth.password")}<input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "reset" ? "new-password" : "current-password"} required minLength={mode === "reset" ? 12 : 8} /></label>}
        {mode === "reset" && <label>{t("auth.reset.confirmPassword")}<input type="password" value={confirmation} onChange={event => setConfirmation(event.target.value)} autoComplete="new-password" required minLength={12} /></label>}
        {error && <div className="loginError" role="alert">{error}</div>}{notice && <div className="loginNotice" role="status">{notice}</div>}
        <button className="loginSubmit" disabled={submitting}>{submitting ? t("auth.submitting") : t(mode === "login" ? "auth.submit" : mode === "forgot" ? "auth.reset.send" : "auth.reset.save")}</button>
        {mode === "login" ? <button className="textButton" type="button" onClick={() => switchMode("forgot")}>{t("auth.reset.forgot")}</button> : <button className="textButton" type="button" onClick={() => switchMode("login")}>{t("auth.reset.back")}</button>}
        <p className="loginHelp">{t("auth.help")}</p>
      </form>
    </section>
  </main>;
}
