import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AuthTelegramBody } from "@workspace/api-zod";
import crypto from "crypto";

const router = Router();

function generateReferralCode(length = 8): string {
  return crypto.randomBytes(length).toString("base64url").slice(0, length).toUpperCase();
}

function generateToken(userId: number): string {
  const payload = { userId, iat: Date.now() };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function parseToken(token: string): { userId: number } | null {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString());
    if (typeof payload.userId !== "number") return null;
    return payload;
  } catch {
    return null;
  }
}

export { parseToken };

// Parse Telegram init data
function parseTelegramInitData(initData: string): Record<string, string> {
  const params: Record<string, string> = {};
  try {
    const urlParams = new URLSearchParams(initData);
    urlParams.forEach((value, key) => {
      params[key] = value;
    });
  } catch {
    // ignore parse errors
  }
  return params;
}

router.post("/auth/telegram", async (req, res) => {
  const parsed = AuthTelegramBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { initData, referralCode } = parsed.data;

  // Parse Telegram user from initData
  let telegramUser: { id: number; first_name: string; last_name?: string; username?: string; photo_url?: string } | null = null;

  try {
    const params = parseTelegramInitData(initData);
    if (params.user) {
      telegramUser = JSON.parse(params.user);
    }
  } catch {
    // ignore
  }

  // In development or when initData is empty, use a test user
  if (!telegramUser) {
    telegramUser = {
      id: 123456789,
      first_name: "Test",
      last_name: "User",
      username: "testuser",
    };
  }

  const telegramId = String(telegramUser.id);

  // Look up or create user
  let [user] = await db.select().from(usersTable).where(eq(usersTable.telegramId, telegramId));

  if (!user) {
    // Find referrer if referral code provided
    let referrerId: number | undefined;
    if (referralCode) {
      const [referrer] = await db.select().from(usersTable).where(eq(usersTable.referralCode, referralCode));
      if (referrer) {
        referrerId = referrer.id;
        // Give referrer bonus points
        await db
          .update(usersTable)
          .set({ points: referrer.points + 500 })
          .where(eq(usersTable.id, referrer.id));
      }
    }

    // Create new user
    let code = generateReferralCode();
    // Ensure unique code
    let existing = await db.select().from(usersTable).where(eq(usersTable.referralCode, code));
    while (existing.length > 0) {
      code = generateReferralCode();
      existing = await db.select().from(usersTable).where(eq(usersTable.referralCode, code));
    }

    const [created] = await db
      .insert(usersTable)
      .values({
        telegramId,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name ?? null,
        username: telegramUser.username ?? null,
        photoUrl: telegramUser.photo_url ?? null,
        points: 100, // Welcome bonus
        referralCode: code,
        referredBy: referrerId ?? null,
      })
      .returning();

    user = created;
  } else {
    // Update user info
    const [updated] = await db
      .update(usersTable)
      .set({
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name ?? null,
        username: telegramUser.username ?? null,
        photoUrl: telegramUser.photo_url ?? null,
      })
      .where(eq(usersTable.id, user.id))
      .returning();
    user = updated;
  }

  const token = generateToken(user.id);

  return res.json({
    user: {
      id: user.id,
      telegramId: user.telegramId,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      photoUrl: user.photoUrl,
      points: user.points,
      referralCode: user.referralCode,
      createdAt: user.createdAt.toISOString(),
    },
    token,
  });
});

export default router;
