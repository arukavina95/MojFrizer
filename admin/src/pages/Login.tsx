import { useState } from "react";
import { strings } from "../lib/strings";
import { supabase } from "../lib/supabase";
import { prevediGresku } from "../lib/prijevod-gresaka";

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
    if (error) setGreska(prevediGresku(error.message));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-warm-50 dark:bg-warm-900">
      <form onSubmit={handleSubmit} className="flex w-80 flex-col gap-3 rounded-2xl bg-white p-8 shadow-sm dark:bg-warm-800">
        <h1 className="mb-2 text-2xl font-extrabold text-primary-600">{strings.login.naslov}</h1>

        <input
          className="rounded-xl border border-warm-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none dark:border-warm-800 dark:bg-warm-900"
          type="email"
          placeholder={strings.login.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          className="rounded-xl border border-warm-200 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none dark:border-warm-800 dark:bg-warm-900"
          type="password"
          placeholder={strings.login.lozinka}
          value={lozinka}
          onChange={(e) => setLozinka(e.target.value)}
          autoComplete="current-password"
        />

        {greska && <p className="text-sm text-danger">{greska}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-primary-500 py-2 text-sm font-bold text-white transition hover:bg-primary-600 disabled:opacity-50"
        >
          {loading ? "..." : strings.login.prijaviSe}
        </button>
      </form>
    </div>
  );
}
