import { strings } from "../lib/strings";

export function Login() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <h1 className="text-2xl font-semibold">{strings.login.naslov}</h1>
    </div>
  );
}
