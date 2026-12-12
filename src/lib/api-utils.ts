import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { prisma } from './db';

interface JwtPayload {
  id: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
  isActive: boolean;
  messId: string | null;
  messName: string | null;
}

// Mess names double as URL segments, so a few words are reserved to avoid
// colliding with real routes.
export const RESERVED_MESS_NAMES = ['api', 'login', 'register'];

// Valid mess name: lowercase letters and single hyphens between words only.
export function isValidMessName(name: string): boolean {
  return /^[a-z]+(?:-[a-z]+)*$/.test(name) && !RESERVED_MESS_NAMES.includes(name);
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function success(data: unknown, status = 200) {
  return json({ success: true, data }, status);
}

export function error(message: string, status = 400) {
  return json({ success: false, message }, status);
}

export async function getAuthUser(req: NextRequest): Promise<AuthUser | null> {
  const token =
    req.cookies.get('token')?.value ||
    req.headers.get('Authorization')?.replace('Bearer ', '');

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true, name: true, email: true, phone: true, avatarUrl: true, role: true, isActive: true,
        messId: true,
        mess: { select: { name: true } },
      },
    });
    if (!user) return null;
    const { mess, ...rest } = user;
    return { ...rest, messName: mess?.name ?? null };
  } catch {
    return null;
  }
}

export async function requireAuth(req: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(req);
  if (!user) throw new ApiError('Access token is required', 401);
  return user;
}

export async function requireAdmin(req: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(req);
  if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
  return user;
}

export async function requireMember(req: NextRequest, monthId: string): Promise<{ user: AuthUser; memberRole: string; memberIsActive: boolean }> {
  const user = await requireAuth(req);

  // Tenant isolation: the month must belong to the user's mess.
  const month = await prisma.month.findUnique({
    where: { id: monthId },
    select: { messId: true },
  });
  if (!month || month.messId !== user.messId) {
    throw new ApiError('You do not have access to this month', 403);
  }

  if (user.role === 'admin') {
    return { user, memberRole: 'admin', memberIsActive: true };
  }

  const member = await prisma.monthMember.findUnique({
    where: { monthId_userId: { monthId, userId: user.id } },
  });

  if (!member) {
    throw new ApiError('You are not a member of this month', 403);
  }

  return { user, memberRole: 'member', memberIsActive: member.isActive };
}

export async function requireMonthOpen(monthId: string, user?: AuthUser) {
  const month = await prisma.month.findUnique({
    where: { id: monthId },
    select: { isClosed: true, messId: true },
  });
  if (!month) {
    throw new ApiError('Month not found', 404);
  }
  // When a user is supplied, enforce tenant isolation.
  if (user && month.messId !== user.messId) {
    throw new ApiError('You do not have access to this month', 403);
  }
  if (month.isClosed) {
    throw new ApiError('This month is closed. Reopen it to make changes.', 403);
  }
}

export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function handleError(err: unknown) {
  if (err instanceof ApiError) {
    return error(err.message, err.statusCode);
  }
  console.error('Unhandled error:', err);
  return error('Internal server error', 500);
}

export async function logActivity(
  monthId: string,
  userId: string,
  action: string,
  entity: string,
  description: string,
  metadata?: Record<string, unknown>
) {
  try {
    await prisma.activityLog.create({
      data: { monthId, userId, action, entity, description, metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined },
    });
  } catch (err) {
    console.warn('Failed to log activity:', err);
  }
}

// Converts camelCase keys to snake_case for API response compatibility.
export function toSnake(obj: Date): Date;
export function toSnake(obj: readonly unknown[]): unknown[];
export function toSnake(obj: Record<string, unknown>): Record<string, unknown>;
export function toSnake(obj: unknown): unknown;
export function toSnake(obj: unknown): unknown {
  if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return obj;
  if (Array.isArray(obj)) return obj.map((v) => toSnake(v));
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    result[snakeKey] = value;
  }
  return result;
}

export const serializeMonth = toSnake;

// Converts a Prisma @db.Date value to a "yyyy-MM-dd" calendar key.
// The MariaDB driver returns DATE columns as a JS Date at local midnight of the
// stored day, so using local getters (not toISOString/UTC) recovers the exact
// calendar date regardless of server timezone.
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function setTokenCookie(response: NextResponse, token: string) {
  response.cookies.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
}
