import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  ClipboardList,
  Database,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Timer,
  User,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import logoCajamar from "@/assets/logotipo-cajamar.png.asset.json";


const nav = [
  { to: "/", label: "Dashboard Geral", icon: LayoutDashboard },
  { to: "/tempos", label: "Tempos de Espera", icon: Timer },
  { to: "/indicadores", label: "Indicadores de Gestão", icon: BarChart3 },
  { to: "/atestados", label: "Atestados x Risco", icon: ClipboardList },
  { to: "/fontes", label: "Fontes de Dados", icon: Database },
] as const;

function HeaderAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState<null | { email?: string }>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  }

  if (loading) {
    return (
      <span className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground">
        <User className="size-4 animate-pulse" />
      </span>
    );
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
      >
        <User className="size-4" />
        Entrar
      </Link>
    );
  }

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
    >
      <LogOut className="size-4" />
      Sair
    </button>
  );
}






export function AppShell({
  titulo,
  descricao,
  acoes,
  children,
}: {
  titulo: string;
  descricao: string;
  acoes?: ReactNode;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur lg:flex">
        <div className="flex items-center gap-3 border-b border-sidebar-border px-6 py-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient shadow-md shadow-primary/25">
            <HeartPulse className="size-6 text-primary-foreground" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold leading-tight text-foreground">
              Saúde Municipal
            </p>
            <p className="truncate text-xs text-muted-foreground">Painel de Indicadores</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">
            Módulos
          </p>
          {nav.map((item) => {
            const ativo = pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  ativo
                    ? "relative flex items-center gap-3 rounded-xl bg-primary/10 px-3 py-2.5 text-sm font-semibold text-primary"
                    : "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }
              >
                {ativo ? (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-gradient" />
                ) : null}
                <Icon className="size-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border px-6 py-4">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Activity className="mt-0.5 size-3.5 shrink-0 text-success" />
            <span>Dados públicos • SES-SP, TCE-SP, IDSC-BR, FNS</span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-border/70 bg-card/70 backdrop-blur-xl">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 md:px-8">
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold tracking-tight sm:text-2xl">
                {titulo}
              </h1>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{descricao}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Link
                to="/"
                className="hidden shrink-0 rounded-xl border border-border bg-card px-2.5 py-1.5 transition-opacity hover:opacity-80 sm:block"
              >
                <img
                  src={logoCajamar.url}
                  alt="Prefeitura de Cajamar"
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <HeaderAuth />
              {acoes}
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto border-t border-border/70 px-3 py-2 lg:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={
                  pathname === item.to
                    ? "whitespace-nowrap rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
                    : "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[110rem] flex-1 space-y-5 px-5 py-6 md:px-8">
          {children}
        </main>

        <footer className="border-t border-border/70 px-5 py-4 text-xs text-muted-foreground md:px-8">
          Painel de Saúde Municipal — indicadores construídos a partir de bases públicas
          (NIES/SES-SP, IEGM/TCE-SP, IDSC-BR, Fundo Nacional de Saúde e IBGE).
        </footer>
      </div>
    </div>
  );
}
