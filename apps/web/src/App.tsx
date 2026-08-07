import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CurrentUser } from "@kapelou/contracts";
import { getCurrentUser, login, logout } from "./api/auth";
import { LoginPage } from "./features/auth/LoginPage";
import { mockCustomer } from "./mocks/customer";
import { mockDashboardSummary } from "./mocks/dashboard";
import { mockEquipment } from "./mocks/equipment";
import { mockServiceRequests } from "./mocks/serviceRequests";

type IconName = "home" | "equipment" | "service" | "calendar" | "documents" | "more" | "bell" | "plus" | "arrow" | "shield" | "clock" | "pin" | "chevron" | "globe" | "headset";

const paths: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  equipment: <><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 13h5M8 17h8"/></>,
  service: <path d="M14.7 6.3a4 4 0 0 0-5-5l2.1 2.1-2.4 2.4-2.1-2.1a4 4 0 0 0 5 5L20 16.4a2.5 2.5 0 0 1-3.6 3.6l-7.7-7.7a4 4 0 0 0-5-5l2.1 2.1-2.4 2.4-2.1-2.1a4 4 0 0 0 5 5z"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/></>,
  documents: <><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v5h5M9 12h6m-6 4h6"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>, arrow: <path d="m9 18 6-6-6-6"/>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zm-3-10 2 2 4-5"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>, globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1zM17 20c0 1-2 2-5 2"/></>,
};

function Icon({ name, size = 21 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{paths[name]}</svg>;
}

const navigation: { key: string; icon: IconName }[] = [
  { key: "dashboard", icon: "home" }, { key: "equipment", icon: "equipment" }, { key: "service", icon: "service" },
  { key: "maintenance", icon: "calendar" }, { key: "documents", icon: "documents" }, { key: "more", icon: "more" },
];

export function App() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="authLoading"><div className="loginMark">K</div><p>Loading…</p></main>;
  if (!user) return <LoginPage onLogin={async (email, password) => setUser(await login(email, password))}/>;
  return <CustomerPortal user={user} onLogout={async () => { await logout(); setUser(null); }}/>;
}

function CustomerPortal({ user, onLogout }: { user: CurrentUser; onLogout: () => Promise<void> }) {
  const { t, i18n } = useTranslation();
  const [active, setActive] = useState("dashboard");
  const [message, setMessage] = useState("");
  const language = i18n.resolvedLanguage?.startsWith("en") ? "en" : "uk";
  const locale = language === "en" ? "en-GB" : "uk-UA";
  const formatDate = (value: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(new Date(value));
  const formatRequestTime = (value: string) => formatDate(value, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const showMessage = (text: string) => { setMessage(text); window.setTimeout(() => setMessage(""), 2200); };

  return <div className="portal">
    <aside className="sidebar">
      <a className="brand" href="#"><span>K</span><strong>KAPELOU</strong></a>
      <div className="customer"><span>{mockCustomer.initials}</span><div><small>{t("account.label")}</small><strong>{mockCustomer.name}</strong></div><Icon name="chevron" size={17}/></div>
      <nav aria-label={t("nav.label")}>
        {navigation.slice(0, 5).map(item => <button className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)} key={item.key}><Icon name={item.icon}/><span>{t(`nav.${item.key}`)}</span>{item.key === "service" && <b>{mockDashboardSummary.activeRequests}</b>}</button>)}
      </nav>
      <div className="sideSupport"><Icon name="headset"/><div><strong>{t("support.title")}</strong><small>{t("support.subtitle")}</small></div><button onClick={() => showMessage(t("support.called"))}>{t("support.action")}</button></div>
      <div className="sideBottom"><button onClick={() => void i18n.changeLanguage(language === "uk" ? "en" : "uk")}><Icon name="globe"/>{language.toUpperCase()}</button><div className="userAvatar">{user.firstName[0]}{user.lastName[0]}</div><div><strong>{user.firstName} {user.lastName}</strong><small>{user.roles[0] ?? t("account.user")}</small></div></div>
    </aside>

    <main>
      <header><a className="mobileBrand" href="#"><span>K</span><strong>KAPELOU</strong></a><div className="headerCompany"><small>{t("account.portal")}</small><strong>{mockCustomer.name}</strong></div><div className="headerActions"><button className="language" onClick={() => void i18n.changeLanguage(language === "uk" ? "en" : "uk")}><Icon name="globe" size={18}/>{language.toUpperCase()}</button><button className="notification" aria-label={t("actions.notifications")}><Icon name="bell"/><i/></button><button className="logoutButton" onClick={() => void onLogout()}>{t("auth.logout")}</button><div className="headerAvatar">{user.firstName[0]}{user.lastName[0]}</div></div></header>

      <div className="page">
        <section className="welcome"><div><p>{formatDate(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" })}</p><h1>{t("dashboard.greeting", { name: user.firstName })}</h1><span>{t("dashboard.intro")}</span></div><button className="primary" onClick={() => showMessage(t("service.created"))}><Icon name="plus" size={19}/>{t("service.create")}</button></section>

        <section className="summary" aria-label={t("dashboard.summary")}>
          <article><div className="summaryIcon equipment"><Icon name="equipment"/></div><div><small>{t("stats.equipment")}</small><strong>{mockDashboardSummary.equipmentTotal}</strong><span className="positive">{t("stats.operational", { count: mockDashboardSummary.equipmentOperational })}</span></div><button aria-label={t("actions.open")}><Icon name="arrow"/></button></article>
          <article><div className="summaryIcon service"><Icon name="service"/></div><div><small>{t("stats.requests")}</small><strong>{mockDashboardSummary.activeRequests}</strong><span>{t("stats.inProgress")}</span></div><button aria-label={t("actions.open")}><Icon name="arrow"/></button></article>
          <article><div className="summaryIcon calendar"><Icon name="calendar"/></div><div><small>{t("stats.maintenance")}</small><strong>{formatDate(mockDashboardSummary.nextMaintenance, { day: "2-digit", month: "short" })}</strong><span>{t("stats.daysLeft", { count: mockDashboardSummary.daysUntilMaintenance })}</span></div><button aria-label={t("actions.open")}><Icon name="arrow"/></button></article>
          <article><div className="summaryIcon shield"><Icon name="shield"/></div><div><small>{t("stats.coverage")}</small><strong>{mockDashboardSummary.coveragePercent}%</strong><span className="positive">{t("stats.covered")}</span></div><button aria-label={t("actions.open")}><Icon name="arrow"/></button></article>
        </section>

        <div className="dashboardGrid">
          <section className="card equipmentCard"><div className="cardHead"><div><h2>{t("equipment.title")}</h2><p>{t("equipment.subtitle")}</p></div><button>{t("actions.viewAll")}<Icon name="arrow" size={17}/></button></div>
            <div className="equipmentList">{mockEquipment.map(item => <article key={item.id}><div className={`machine ${item.visual === "shuttle" ? "" : item.visual}`}><span/><i/></div><div className="equipmentInfo"><span className={`status ${item.status === "operational" ? "ok" : "warning"}`}>{t(`status.${item.status}`)}</span><h3>{item.name}</h3><p>{item.id} · {item.model}</p><small><Icon name="pin" size={14}/>{item.location}</small></div><div className="nextService"><small>{t("equipment.nextMaintenance")}</small>{item.maintenanceOverdueDays ? <strong className="late">{t("equipment.overdue", { count: item.maintenanceOverdueDays })}</strong> : <strong>{formatDate(item.nextMaintenance, { day: "2-digit", month: "long", year: "numeric" })}</strong>}</div><button className="rowAction"><Icon name="arrow"/></button></article>)}</div>
          </section>

          <aside className="rightColumn"><section className="card requestCard"><div className="cardHead"><div><h2>{t("requests.title")}</h2><p>{t("requests.subtitle")}</p></div><button>{t("actions.viewAll")}<Icon name="arrow" size={17}/></button></div><div className="requestList">{mockServiceRequests.map(request => <article key={request.id}><div><span className={`status ${request.status === "inProgress" ? "progress" : "new"}`}>{t(`status.${request.status}`)}</span><small>{request.id}</small></div><h3>{request.title}</h3><p>{request.equipmentName}</p><footer><span><Icon name="clock" size={14}/>{formatRequestTime(request.updatedAt)}</span><b>{request.assigneeInitials}</b></footer></article>)}</div></section>
            <section className="quickHelp"><div className="helpIcon"><Icon name="headset"/></div><div><h2>{t("support.needHelp")}</h2><p>{t("support.description")}</p></div><button onClick={() => showMessage(t("support.called"))}>{t("support.contact")}</button></section></aside>
        </div>
      </div>
      <nav className="bottomNav" aria-label={t("nav.mobileLabel")}>{navigation.slice(0, 3).concat(navigation.slice(5)).map(item => <button className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)} key={item.key}><span><Icon name={item.icon}/>{item.key === "service" && <i>{mockDashboardSummary.activeRequests}</i>}</span><small>{t(`nav.${item.key}`)}</small></button>)}</nav>
    </main>
    {message && <div className="toast">{message}</div>}
  </div>;
}
