import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { db, users } from "@/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await currentUser();
  const origin = new URL(request.url).origin;

  if (!user) {
    return NextResponse.redirect(new URL("/sign-in", origin));
  }

  const email = user.primaryEmailAddress?.emailAddress;

  if (!email) {
    return NextResponse.json(
      { error: "Cannot sync Clerk user without a primary email address." },
      { status: 400 },
    );
  }

  const name =
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    null;
  const now = new Date();

  await db
    .insert(users)
    .values({
      clerkUserId: user.id,
      email,
      name,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: users.clerkUserId,
      set: {
        email,
        name,
        updatedAt: now,
      },
    });

  return NextResponse.redirect(new URL("/", origin));
}
