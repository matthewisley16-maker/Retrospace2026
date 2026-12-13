// THIS FILE IS READ ONLY. Do not touch this file unless you are correctly adding a new auth provider in accordance to the vly auth documentation

import { convexAuth } from "@convex-dev/auth/server";
import { Anonymous } from "@convex-dev/auth/providers/Anonymous";
import { Password } from "@convex-dev/auth/providers/Password";
import { emailOtp } from "./auth/emailOtp";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

// Members sign in with a username and a password. No email address is asked
// for and no mail is sent. The provider stores an email-shaped id, so the
// username becomes a local-only address that never leaves the database.
const usernamePassword = Password({
  profile: (params) => {
    const username = String(params.username ?? "").trim().toLowerCase();
    if (!USERNAME_RE.test(username)) {
      throw new Error(
        "Usernames need 3-20 lowercase letters, numbers or underscores.",
      );
    }
    return {
      email: `${username}@username.retrospace.local`,
      name: username,
    };
  },
});

// emailOtp stays in the list for deployments that have VLY_INTEGRATION_KEY set.
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [usernamePassword, emailOtp, Anonymous],
});