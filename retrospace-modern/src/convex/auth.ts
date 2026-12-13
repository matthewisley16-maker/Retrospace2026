// THIS FILE IS READ ONLY. Do not touch this file unless you are correctly adding a new auth provider in accordance to the vly auth documentation

import { convexAuth } from "@convex-dev/auth/server";
import { Anonymous } from "@convex-dev/auth/providers/Anonymous";
import { Password } from "@convex-dev/auth/providers/Password";
import { emailOtp } from "./auth/emailOtp";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Members sign in with a username and a password, and the site sends no mail.
// The provider needs an email-shaped account id, so the username becomes a
// local-only address that never leaves the database. A real email address is
// optional: it is kept as contactEmail only, so the username stays the login.
const usernamePassword = Password({
  profile: (params) => {
    const username = String(params.username ?? "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) {
      throw new Error(
        "Usernames need 3-20 lowercase letters, numbers or underscores.",
      );
    }
    const typed = String(params.email ?? "").trim().toLowerCase();
    if (typed && !EMAIL_RE.test(typed)) {
      throw new Error("That email address does not look right.");
    }
    return {
      email: `${username}@username.retrospace.local`,
      name: username,
      ...(typed ? { contactEmail: typed } : {}),
    };
  },
});

// emailOtp stays in the list for deployments that have VLY_INTEGRATION_KEY set.
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [usernamePassword, emailOtp, Anonymous],
});