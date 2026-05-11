import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export interface SessionData {
  user?: SessionUser;
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET ?? "fallback-secret-for-dev-only-must-be-32-chars",
  cookieName: "minitask_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
