import { useSession } from "@/lib/session";
import { useSubmit } from "@/lib/useSubmit";
import { Suspense, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Box, Btn, Field, Notice, TextInput } from "@/components/retro";

function resolveReturnTo(value: string | null, fallback = "/me") {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}

function LoginInner() {
  const { signIn, isAuthenticated } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = resolveReturnTo(params.get("returnTo"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { busy, error, run } = useSubmit();

  if (isAuthenticated) {
    navigate(returnTo, { replace: true });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("username", username.trim().toLowerCase());
    formData.set("password", password);
    formData.set("flow", "signIn");
    const result = await run(async () => {
      try {
        return await signIn("password", formData);
      } catch (thrown) {
        const text = String((thrown as Error)?.message ?? thrown);
        // Convex hides the server text in production
        if (/invalid credentials|server error|called by client/i.test(text)) {
          throw new Error("Wrong username or password.");
        }
        throw thrown;
      }
    });
    if (result !== undefined) navigate(returnTo, { replace: true });
  }

  async function guest() {
    // guests browse with no session and no account — nothing is written
    navigate("/browse", { replace: true });
  }

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
        flexWrap: "wrap",
      }}
    >
      <div style={{ flex: "1 1 380px", minWidth: 280 }}>
        <Box title="Member Log In">
          <form onSubmit={submit}>
            <p style={{ marginTop: 0 }}>
              Enter the username and password you chose when you signed up.
            </p>
            <Field label="Username">
              <TextInput
                name="username"
                required
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="xX_razorlip_Xx"
              />
            </Field>
            <Field label="Password">
              <TextInput
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="your password"
              />
            </Field>
            {error ? <Notice>{error}</Notice> : null}
            <div style={{ marginTop: 6 }}>
              <Btn type="submit" variant="primary" disabled={busy}>
                {busy ? "Logging in…" : "Log me in"}
              </Btn>{" "}
              <Btn onClick={guest} disabled={busy}>
                Skip it — browse as a guest
              </Btn>
            </div>
            <p className="retro-meta" style={{ marginBottom: 0 }}>
              New here? <Link to="/signup">Create your profile</Link> — it takes
              about 30 seconds.
            </p>
          </form>
        </Box>
      </div>

      <div style={{ flex: "1 1 260px", minWidth: 240 }}>
        <Box title="Why log in?">
          <ul style={{ margin: "0 0 8px 16px", padding: 0 }}>
            <li>See your friends' comments and mail</li>
            <li>Arrange your Top 8</li>
            <li>Save and publish your own layouts</li>
            <li>Use the AI profile designer</li>
          </ul>
          <p className="retro-meta" style={{ marginBottom: 0 }}>
            Your password is stored as a secure hash, so nobody on the site can
            read it. Anyone can look around first — an account is only needed
            when you want to post, comment or publish.
          </p>
        </Box>
        <Box title="Trouble signing in?">
          <p style={{ marginTop: 0 }} className="retro-meta">
            Check the spelling of your username and password. Still stuck? Browse
            as a guest for now — your account is still there.
          </p>
          <Link to="/learn">New to all of this? Read the beginner guide →</Link>
        </Box>
      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<Box title="Loading">Loading…</Box>}>
      <LoginInner />
    </Suspense>
  );
}
