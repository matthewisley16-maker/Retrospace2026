import { v } from "convex/values";
import { query } from "./_generated/server";

/** Sign-in names are stored as local-only addresses; see convex/auth.ts. */
const LOCAL_DOMAIN = "username.retrospace.local";
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

/**
 * True when the username already has an account.
 *
 * Convex hides the text of errors from sign-in in a production deployment, so
 * the sign-up page asks this before it tries to create the account.
 */
export const usernameTaken = query({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    const name = username.trim().toLowerCase();
    if (!USERNAME_RE.test(name)) return false;
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) =>
        q
          .eq("provider", "password")
          .eq("providerAccountId", `${name}@${LOCAL_DOMAIN}`),
      )
      .unique();
    return account !== null;
  },
});
