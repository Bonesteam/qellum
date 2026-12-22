import { cookies } from "next/headers";
import { ComponentType, ReactNode } from "react";
import { UserProvider } from "@/context/UserContext";
import { IUser, Nullable } from "@/types/user.types";
import { ENV } from "@/backend/config/env";
import { verifyAccessToken } from "@/backend/utils/jwt";
import { authController } from "@/backend/controllers/auth.controller";

interface WrappedComponentProps { children?: ReactNode; }

export function authWrapper<T extends WrappedComponentProps>(Component: ComponentType<T>) {
    return async function WrappedComponent(props: T) {
        let user: Nullable<IUser> = null;
        let expiresAt: number | null = null;
        const c = await cookies();

        try {
            const accessToken = c.get(ENV.ACCESS_COOKIE_NAME)?.value;
            if (accessToken) {
                try {
                    const payload = await verifyAccessToken<{ sub?: string; id?: string; _id?: string; exp?: number }>(accessToken);
                    const userId = payload.sub || payload.id || payload._id;
                    if (userId) {
                        user = (await authController.me(userId)) as unknown as IUser;
                        expiresAt = payload.exp ?? null;
                    }
                } catch {
                    // Access token expired or invalid: treat the visitor as signed out
                }
            }

        } catch (e) {
            console.error("authWrapper user fetch error:", e);
        }

        return (
            <UserProvider user={user} expiresAt={expiresAt}>
                <Component {...props} />
            </UserProvider>
        );
    };
}
