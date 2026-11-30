"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";
import { useHaqDaarStore } from "@/lib/store";

export function NotificationsBell() {
  const { notifications, markNotificationsRead } = useHaqDaarStore();
  const [open, setOpen] = useState(false);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          markNotificationsRead();
        }}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-brand-navy bg-white text-brand-navy shadow-[2px_2px_0_#1A1550] hover:bg-brand-lime"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-brand-navy bg-brand-pink text-[9px] font-black text-brand-navy">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-2xl border-[3px] border-brand-navy bg-white p-3.5 text-brand-navy shadow-[5px_5px_0_#1A1550]">
          <div className="flex items-center justify-between border-b border-brand-navy/15 pb-2">
            <span className="font-display text-sm uppercase">Notifications</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="py-4 text-center text-xs font-semibold text-brand-navy/60">
              Abhi koi naya alert nahi hai.
            </p>
          ) : (
            <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-xl border border-brand-navy/15 bg-brand-offwhite p-2 text-xs font-semibold"
                >
                  <div>{n.text}</div>
                  <div className="mt-0.5 text-[10px] text-brand-navy/55">
                    {n.time}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
