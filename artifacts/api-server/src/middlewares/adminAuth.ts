import type { Request, Response, NextFunction } from "express";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "ghana2024";

const sessions = new Map<string, { authenticated: boolean; username: string }>();

export function getSession(req: Request): { authenticated: boolean; username: string } | null {
  // Support both x-session-token header and Authorization: Bearer <token>
  const direct = req.headers["x-session-token"] as string | undefined;
  if (direct) {
    return sessions.get(direct) ?? null;
  }

  const auth = req.headers["authorization"] as string | undefined;
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7);
    return sessions.get(token) ?? null;
  }

  return null;
}

export function createSession(username: string): string {
  const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
  sessions.set(token, { authenticated: true, username });
  return token;
}

export function destroySession(token: string): void {
  sessions.delete(token);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getSession(req);
  if (!session?.authenticated) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

export { ADMIN_USERNAME, ADMIN_PASSWORD };
