import { useState } from "react";
import { strings } from "../lib/strings";
import { supabase } from "../lib/supabase";

export function Login() {
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [loading, setLoading] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGreska(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: lozinka });
    setLoading(false);
    if (error) setGreska(error.message);
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit} className="flex w-80 flex-col gap-3">
        <h1 className="mb-2 text-2xl font-semibold">{strings.login.naslov}</h1>

        <input
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          type="email"
          placeholder={strings.login.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          type="password"
          placeholder={strings.login.lozinka}
          value={lozinka}
          onChange={(e) => setLozinka(e.target.value)}
          autoComplete="current-password"
        />

        {greska && <p className="text-sm text-red-600">{greska}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-neutral-900 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "..." : strings.login.prijaviSe}
        </button>
      </form>
    </div>
  );
}
