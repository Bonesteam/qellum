"use client";

import { useEffect } from "react";
import { useSessionExpiry } from "@/context/UserContext";

/**
 * Auto-logout when the access token expires (ACCESS_TOKEN_EXPIRES, 90m by default).
 * - fires a timer at the token's exp time;
 * - if any /api/ call answers 401 while the page still shows a signed-in user, logs out too.
 * Either way the user lands on /sign-in?expired=1 instead of seeing "Invalid or expired token".
 */
const SKIP = ["/api/auth/login", "/api/auth/register", "/api/auth/logout", "/api/auth/refresh"];

export default function SessionWatcher() {
    const expiresAt = useSessionExpiry();
    useEffect(() => {
        if (!expiresAt) return;
        let done = false;

        const logout = async () => {
            if (done) return;
            done = true;
            try {
                await originalFetch("/api/auth/logout", { method: "POST", credentials: "include" });
            } catch {
                /* ignore */
            }
            window.location.href = "/sign-in?expired=1";
        };

        const originalFetch = window.fetch.bind(window);
        window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
            const res = await originalFetch(input, init);
            try {
                const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
                const path = new URL(url, window.location.origin);
                if (
                    res.status === 401 &&
                    path.origin === window.location.origin &&
                    path.pathname.startsWith("/api/") &&
                    !SKIP.some((p) => path.pathname.startsWith(p))
                ) {
                    void logout();
                }
            } catch {
                /* ignore */
            }
            return res;
        };

        const ms = expiresAt * 1000 - Date.now();
        const timer = setTimeout(logout, Math.max(ms, 0));

        return () => {
            clearTimeout(timer);
            window.fetch = originalFetch;
        };
    }, [expiresAt]);

    return null;
}
