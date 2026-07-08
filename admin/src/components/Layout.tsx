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
      <aside className="w-64 shrink-0 border-r border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-6 px-2 text-lg font-semibold">MojFrizer</div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${
                  isActive
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    : "text-neutral-700 hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-800"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 w-full rounded-md px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-800"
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
