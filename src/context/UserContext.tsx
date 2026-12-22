"use client";
import React, { createContext, useContext } from "react";
import {IUser, Nullable} from "@/types/user.types";

export const UserContext = createContext<Nullable<IUser>>(null);
export const SessionExpiryContext = createContext<number | null>(null);

export function useSessionExpiry(): number | null {
    return useContext(SessionExpiryContext);
}

export function useUser(): Nullable<IUser> {
    return useContext(UserContext);
}

export function UserProvider({
                                 user,
                                 expiresAt = null,
                                 children,
                             }: {
    user: Nullable<IUser>;
    expiresAt?: number | null;
    children: React.ReactNode;
}) {
    return (
        <UserContext.Provider value={user}>
            <SessionExpiryContext.Provider value={user ? expiresAt : null}>{children}</SessionExpiryContext.Provider>
        </UserContext.Provider>
    );
}
