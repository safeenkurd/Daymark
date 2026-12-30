import { useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  FlaskConical,
} from "lucide-react";
import { useStore } from "../store/useStore";

export function LoginPage() {
  const { status, signIn, error } = useStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const busy = status === "signingIn";
  return (
    <>
      <h1>Welcome back</h1>
      <p>Sign in to manage your tasks.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void signIn(username.trim(), password);
        }}
      >
        <label htmlFor="username">Username</label>
        <div className="field">
          <UserRound />
          <input
            id="username"
            autoComplete="username"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            pattern=".*\S.*"
          />
        </div>
        <label htmlFor="password">Password</label>
        <div className="field">
          <LockKeyhole />
          <input
            id="password"
            autoComplete="current-password"
            type={visible ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
          <ArrowRight />
        </button>
      </form>
      <div className="divider">or</div>
      <button
        className="demo"
        disabled={busy}
        onClick={() => {
          setUsername("emilys");
          setPassword("emilyspass");
          void signIn("emilys", "emilyspass");
        }}
      >
        <FlaskConical />
        Try demo account
      </button>
    </>
  );
}
