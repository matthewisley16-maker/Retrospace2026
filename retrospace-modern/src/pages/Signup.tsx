import { api } from "@/convex/_generated/api";
import { useSession } from "@/lib/session";
import { useProfileSetup } from "@/lib/useProfileSetup";
import { useSubmit } from "@/lib/useSubmit";
import { useMutation, useQuery } from "convex/react";
import { Suspense, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Box, Btn, Field, Notice, Select, TextInput } from "@/components/retro";
import { ScenePicker } from "@/components/ScenePicker";
import { MOOD_EMOTICONS } from "@/lib/format";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function SignupInner() {
  const { signIn, signOut, isAuthenticated, profile } = useSession();
  const {
    createProfile,
    busy: setupBusy,
    error: setupError,
    staleSession,
  } = useProfileSetup();
  const updateProfile = useMutation(api.profiles.update);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mood, setMood] = useState("");
  const [emoticon, setEmoticon] = useState(MOOD_EMOTICONS[0]);
  const [scene, setScene] = useState<string>("emo");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const { busy, error, run } = useSubmit();

  // a signed-in guest without a profile still needs this page
  if (isAuthenticated && profile) navigate("/me", { replace: true });

  const usernameOk = USERNAME_RE.test(username);
  const passwordOk = password.length >= 8 && password === confirm;
  // Convex hides sign-in error text in production, so ask before signing up
  const taken = useQuery(
    api.authCheck.usernameTaken,
    usernameOk ? { username } : "skip",
  );
  const usernameTaken = taken === true;

  async function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!usernameOk || !passwordOk || usernameTaken) return;
    const formData = new FormData(event.currentTarget);
    formData.set("username", username);
    formData.set("password", password);
    formData.set("flow", "signUp");
    const signedIn = await run(async () => {
      try {
        return await signIn("password", formData);
      } catch (thrown) {
        const text = String((thrown as Error)?.message ?? thrown);
        if (/already exists|server error|called by client/i.test(text)) {
          throw new Error("That username is taken. Try another one.");
        }
        throw thrown;
      }
    });
    if (signedIn === undefined) return;
    // `signIn` only stores the tokens; the client attaches them on its next
    // render, so createProfile retries until the request is authenticated
    // instead of failing with "Sign in first to create your profile."
    const created = await createProfile({
      username,
      displayName: displayName || username,
    });
    if (created === undefined) return;
    // save the mood, emoticon and scene they picked while signing up
    await run(() =>
      updateProfile({
        moodEmoticon: emoticon,
        headline: mood || undefined,
        scene,
      }),
    );
    navigate("/me", { replace: true });
  }

  async function guest() {
    // Browsing is open to everyone. No session is started and no account row
    // is written — a profile only exists once the sign-up completes.
    navigate("/browse", { replace: true });
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 420px", minWidth: 280 }}>
        <Box title="Sign up — it takes about 30 seconds">
          <form onSubmit={submitDetails}>
              <div className="retro-subbox">
                <b>1. Your profile URL</b>
                <p className="retro-meta" style={{ margin: "3px 0" }}>
                  Your page will live at retrospace.example/profile/<b>username</b>.
                  Letters, numbers and underscores, 3–20 characters.
                </p>
                <Field label="Username" hint="this is also your log in">
                  <TextInput
                    value={username}
                    onChange={(event) =>
                      setUsername(
                        event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                      )
                    }
                    maxLength={20}
                    required
                    placeholder="xX_razorlip_Xx"
                  />
                </Field>
                {username && !usernameOk ? (
                  <Notice>Usernames need 3–20 lowercase letters, numbers or underscores.</Notice>
                ) : null}
                {usernameOk && usernameTaken ? (
                  <Notice>That username is taken. Try another one.</Notice>
                ) : null}
                {usernameOk && !usernameTaken ? (
                  <div className="retro-ok">
                    Your page: /profile/{username}
                  </div>
                ) : null}
              </div>

              <div className="retro-subbox">
                <b>2. How you introduce yourself</b>
                <Field label="Display name" hint="your name on the site">
                  <TextInput
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    maxLength={40}
                    placeholder="Nova Reyes"
                  />
                </Field>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <div style={{ flex: "1 1 140px" }}>
                    <Field label="Mood emoticon">
                      <Select
                        value={emoticon}
                        onChange={(event) => setEmoticon(event.target.value as never)}
                      >
                        {MOOD_EMOTICONS.map((choice) => (
                          <option key={choice} value={choice}>
                            {choice}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <div style={{ flex: "1 1 160px" }}>
                    <Field label="Your scene">
                      <ScenePicker value={scene} onChange={setScene} />
                    </Field>
                  </div>
                </div>
                <Field label="Mood line" hint="optional">
                  <TextInput
                    value={mood}
                    onChange={(event) => setMood(event.target.value)}
                    maxLength={120}
                    placeholder="~*~ i'm fine, i promise ~*~"
                  />
                </Field>
              </div>

              <div className="retro-subbox">
                <b>3. Your password</b>
                <p className="retro-meta" style={{ margin: "3px 0" }}>
                  You log in with your username and this password. An email
                  address is optional: add one only if you want to be reachable.
                  Nothing is sent to you.
                </p>
                <Field label="Email address" hint="optional">
                  <TextInput
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </Field>
                <Field label="Password" hint="8 characters or more">
                  <TextInput
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </Field>
                <Field label="Repeat password">
                  <TextInput
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                  />
                </Field>
                {password && password.length < 8 ? (
                  <Notice>Passwords need 8 characters or more.</Notice>
                ) : null}
                {confirm && confirm !== password ? (
                  <Notice>The two passwords do not match.</Notice>
                ) : null}
              </div>

              {error || setupError ? (
                <Notice>{error ?? setupError}</Notice>
              ) : null}
              {staleSession ? (
                <p>
                  <Btn
                    disabled={busy || setupBusy}
                    onClick={() => {
                      void signOut();
                    }}
                  >
                    Sign out and start again
                  </Btn>
                </p>
              ) : null}

              <Btn
                type="submit"
                variant="primary"
                disabled={
                  busy || setupBusy || !usernameOk || !passwordOk || usernameTaken
                }
              >
                {busy || setupBusy ? "Creating your account…" : "Create my profile"}
              </Btn>{" "}
              <Btn onClick={guest} disabled={busy}>
                Just browse for now
              </Btn>
            </form>
        </Box>
      </div>

      <div style={{ flex: "1 1 260px", minWidth: 240 }}>
        <Box title="What you get">
          <ul style={{ margin: "0 0 8px 16px", padding: 0 }}>
            <li>Your own profile page you can decorate completely</li>
            <li>Top 8, comments, testimonials and mail</li>
            <li>Blogs, bulletins, groups and events</li>
            <li>Publish your layout for other members to use</li>
          </ul>
          <p className="retro-meta" style={{ marginBottom: 0 }}>
            Already a member? <Link to="/login">Log in here</Link>. Not ready
            yet? Everything is browsable first — profiles, layouts and previews —
            and nothing is saved until you finish signing up.
          </p>
        </Box>
        <Box title="House rules">
          <p style={{ marginTop: 0 }} className="retro-meta">
            Be normal in the comments. No harassment, no stolen music, no
            scripts in your CSS. Themes are sandboxed and scanned, and anyone can
            report a profile or layout.
          </p>
        </Box>
      </div>
    </div>
  );
}

export default function Signup() {
  return (
    <Suspense fallback={<Box title="Loading">Loading…</Box>}>
      <SignupInner />
    </Suspense>
  );
}
