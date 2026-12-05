"use client";

// ==========================================================================
// /admin - the staff page.
// --------------------------------------------------------------------------
// HOW LOGIN WORKS HERE:
//   * LoginForm POSTs to /api/auth and receives the staff session tokens.
//   * The access token lives in React state + localStorage and is attached
//     to every admin API call by AdminProvider (components/admin/adminKit).
//   * Sessions last 1 hour. When a call gets a 401, AdminProvider renews
//     the session with the refresh token and retries - staff only see the
//     login screen again if that fails too.
//
// LOADING SCHEME:
//   * A remembered session opens the dashboard immediately (no network
//     round-trip first); the first API call validates it.
//   * Tabs are code-split and kept mounted after their first visit, so
//     switching back is instant and doesn't refetch.
// ==========================================================================

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/i18n";
import LoginForm from "@/components/admin/LoginForm";
import ProductManager from "@/components/admin/ProductManager";
import { AdminProvider, ListSkeleton, TOKEN_KEY, REFRESH_KEY } from "@/components/admin/adminKit";

// Non-default tabs load their code only when first opened.
const tabLoading = () => <ListSkeleton rows={3} variant="card" />;
const BannerManager = dynamic(() => import("@/components/admin/BannerManager"), { loading: tabLoading });
const PromotionManager = dynamic(() => import("@/components/admin/PromotionManager"), { loading: tabLoading });
const OrderManager = dynamic(() => import("@/components/admin/OrderManager"), { loading: tabLoading });

// Orders comes FIRST - incoming customers matter more than adding stock.
// The Orders tab button is also styled bigger (admin-tabs__tab--primary).
const TABS = ["orders", "products", "banners", "promotions"];

export default function AdminPage() {
  const { t } = useLanguage();

  // "checking" -> "login" | "ready"
  const [authState, setAuthState] = useState("checking");
  const [token, setToken] = useState(null);
  const [notice, setNotice] = useState(null); // e.g. "session expired" on the login screen

  const [tab, setTab] = useState("orders");
  // Tabs stay mounted once visited (keeps their data + scroll position).
  // The default tab must be in this set from the start, or its panel
  // never renders until the staff switches away and back.
  const [visited, setVisited] = useState(() => new Set(["orders"]));

  // --- restore a remembered session (sync - no network wait) --------------
  useEffect(() => {
    let saved = null;
    let refresh = null;
    try {
      saved = localStorage.getItem(TOKEN_KEY);
      refresh = localStorage.getItem(REFRESH_KEY);
    } catch {}
    if (saved || refresh) {
      // With only a refresh token, the first API call will 401 and
      // AdminProvider renews the session transparently.
      setToken(saved);
      setAuthState("ready");
    } else {
      setAuthState("login");
    }
  }, []);

  function handleLogin({ accessToken, refreshToken }) {
    try {
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_KEY, refreshToken);
    } catch {
      // private mode - login still works for this page view
    }
    setNotice(null);
    setToken(accessToken);
    setAuthState("ready");
  }

  const clearSession = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
    } catch {}
    setToken(null);
    setVisited(new Set(["orders"]));
    setTab("orders");
    setAuthState("login");
  }, []);

  const handleSessionExpired = useCallback(() => {
    setNotice(t.admin.sessionExpired);
    clearSession();
  }, [clearSession, t]);

  function openTab(next) {
    setTab(next);
    setVisited((v) => (v.has(next) ? v : new Set(v).add(next)));
  }

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  function onTabKeyDown(e) {
    const i = TABS.indexOf(tab);
    let next = null;
    if (e.key === "ArrowRight") next = TABS[(i + 1) % TABS.length];
    if (e.key === "ArrowLeft") next = TABS[(i - 1 + TABS.length) % TABS.length];
    if (e.key === "Home") next = TABS[0];
    if (e.key === "End") next = TABS[TABS.length - 1];
    if (next) {
      e.preventDefault();
      openTab(next);
      document.getElementById(`admin-tab-${next}`)?.focus();
    }
  }

  // =========================================================================
  // render
  // =========================================================================

  if (authState === "checking") {
    return (
      <div className="admin-login" role="status" aria-label={t.admin.loading}>
        <span className="spinner spinner--lg" />
      </div>
    );
  }

  if (authState === "login") {
    return <LoginForm onLogin={handleLogin} notice={notice} />;
  }

  const tabLabels = {
    products: t.banners.tabProducts,
    banners: t.banners.tabTitle,
    promotions: t.promoAdmin.tabTitle,
    orders: t.orders.tabTitle,
  };

  return (
    <AdminProvider token={token} onTokenChange={setToken} onSessionExpired={handleSessionExpired}>
      <div className="admin-page">
        <div className="container">
          <div className="admin-bar">
            <h1 className="admin-bar__title">{t.admin.title}</h1>
            <div className="admin-bar__actions">
              <button className="btn btn--outline" type="button" onClick={clearSession}>
                {t.admin.logout}
              </button>
            </div>
          </div>

          <div className="admin-tabs" role="tablist" aria-label={t.admin.title} onKeyDown={onTabKeyDown}>
            {TABS.map((id) => (
              <button
                key={id}
                id={`admin-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls={`admin-panel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                className={`admin-tabs__tab ${tab === id ? "admin-tabs__tab--active" : ""} ${id === "orders" ? "admin-tabs__tab--primary" : ""}`}
                onClick={() => openTab(id)}
              >
                {tabLabels[id]}
              </button>
            ))}
          </div>

          {TABS.map((id) =>
            visited.has(id) ? (
              <section
                key={id}
                id={`admin-panel-${id}`}
                role="tabpanel"
                aria-labelledby={`admin-tab-${id}`}
                hidden={tab !== id}
              >
                {id === "products" && <ProductManager />}
                {id === "banners" && <BannerManager />}
                {id === "promotions" && <PromotionManager />}
                {id === "orders" && <OrderManager active={tab === "orders"} />}
              </section>
            ) : null
          )}
        </div>
      </div>
    </AdminProvider>
  );
}

