"use client";

// ==========================================================================
// useSortableList - shared list logic for the Banners and Promotions tabs:
// load, reorder (swap sort_order with the neighbour), show/hide, delete,
// and merge saved rows - all updating the list IN PLACE (optimistically,
// rolled back on failure) instead of re-downloading the whole list.
// ==========================================================================

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { useAdmin } from "@/components/admin/adminKit";

/**
 * @param endpoint  "/api/banners"
 * @param listKey   key of the array in the GET response ("banners")
 * @param itemKey   key of the row in POST/PUT responses ("banner")
 */
export function useSortableList(endpoint, listKey, itemKey) {
  const { t } = useLanguage();
  const { api, toast } = useAdmin();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [pendingId, setPendingId] = useState(null); // row with a request in flight

  const load = useCallback(async () => {
    setStatus((s) => (s === "ready" ? s : "loading"));
    try {
      const data = await api(`${endpoint}?admin=1`);
      setItems(data[listKey] || []);
      setStatus("ready");
    } catch (err) {
      if (err.message !== "session-expired") setStatus("error");
    }
  }, [api, endpoint, listKey]);

  useEffect(() => {
    load();
  }, [load]);

  const fail = (err) => {
    if (err?.message !== "session-expired") toast(t.admin.actionFailed, "error");
  };

  async function move(item, direction) {
    const i = items.findIndex((x) => x.id === item.id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= items.length) return;
    const a = items[i];
    const b = items[j];
    const before = items;
    // Swap positions AND sort_order values locally, right away.
    const next = [...items];
    next[i] = { ...b, sort_order: a.sort_order };
    next[j] = { ...a, sort_order: b.sort_order };
    setItems(next);
    setPendingId(item.id);
    try {
      // Both updates in parallel instead of one after the other.
      await Promise.all([
        api(endpoint, { method: "PUT", body: { id: a.id, sort_order: b.sort_order } }),
        api(endpoint, { method: "PUT", body: { id: b.id, sort_order: a.sort_order } }),
      ]);
    } catch (err) {
      setItems(before);
      fail(err);
    } finally {
      setPendingId(null);
    }
  }

  async function toggleActive(item) {
    const flip = (list, value) => list.map((x) => (x.id === item.id ? { ...x, is_active: value } : x));
    setItems((list) => flip(list, !item.is_active));
    setPendingId(item.id);
    try {
      await api(endpoint, { method: "PUT", body: { id: item.id, is_active: !item.is_active } });
    } catch (err) {
      setItems((list) => flip(list, item.is_active));
      fail(err);
    } finally {
      setPendingId(null);
    }
  }

  /** Returns true on success (so the confirm dialog can close). */
  async function remove(item) {
    try {
      await api(`${endpoint}?id=${item.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== item.id));
      toast(t.admin.deleted);
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }

  /** POST or PUT a row; merges the saved row into the list. Throws on failure. */
  async function save(payload, id) {
    const data = await api(endpoint, { method: id ? "PUT" : "POST", body: id ? { ...payload, id } : payload });
    const row = data[itemKey];
    if (!row) {
      load();
    } else if (id) {
      setItems((list) => list.map((x) => (x.id === id ? row : x)));
    } else {
      setItems((list) => [...list, row].sort((x, y) => (x.sort_order ?? 0) - (y.sort_order ?? 0)));
    }
    toast(t.admin.saved);
  }

  return { items, status, pendingId, load, move, toggleActive, remove, save };
}
