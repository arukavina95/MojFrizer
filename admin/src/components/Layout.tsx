import { NavLink, Outlet } from "react-router-dom";
import { strings } from "../lib/strings";
import { supabase } from "../lib/supabase";

const navItems = [
  { to: "/", label: strings.nav.dashboard, end: true },
  { to: "/kalendar", label: strings.nav.kalendar },
  { to: "/rezervacije", label: strings.nav.rezervacije },
  { to: "/usluge", label: strings.nav.usluge },
  { to: "/frizeri", label: strings.nav.frizeri },
  { to: "/klijenti", label: strings.nav.klijenti },
  { to: "/promocije", label: strings.nav.promocije },
  { to: "/postavke", label: strings.nav.postavke },
];

export function Layout() {
  return (
    <div className="flex h-full min-h-screen">
      <aside className="w-64 shrink-0 border-r border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
        <div className="mb-6 px-2 text-lg font-bold text-primary-600">MojFrizer</div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-semibold ${
                  isActive
                    ? "bg-primary-500 text-white"
                    : "text-warm-800 hover:bg-primary-50 dark:text-warm-400 dark:hover:bg-warm-800"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 w-full rounded-xl px-3 py-2 text-left text-sm text-warm-800 hover:bg-primary-50 dark:text-warm-400 dark:hover:bg-warm-800"
        >
          {strings.nav.odjava}
        </button>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
