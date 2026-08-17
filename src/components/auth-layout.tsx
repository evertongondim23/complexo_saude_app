import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { HeartPulse } from "lucide-react";
import logoCajamar from "@/assets/logotipo-cajamar.png.asset.json";

export function AuthLayout({
  titulo,
  descricao,
  chamada,
  destaque,
  children,
  rodape,
}: {
  titulo: string;
  descricao: string;
  chamada: string;
  destaque: string;
  children: ReactNode;
  rodape: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-card shadow-[0_24px_80px_oklch(0.21_0.035_264.4/12%)]">
        <div className="grid gap-0 p-3 md:grid-cols-2 md:p-4">
          {/* Painel visual */}
          <div className="relative hidden overflow-hidden rounded-2xl bg-brand-gradient p-8 md:flex md:flex-col md:justify-between">
            <div
              className="pointer-events-none absolute -left-24 top-1/4 size-96 rounded-full opacity-70 blur-3xl"
              style={{ background: "oklch(0.72 0.15 240)" }}
            />
            <div
              className="pointer-events-none absolute -right-16 bottom-0 size-80 rounded-full opacity-60 blur-3xl"
              style={{ background: "oklch(0.75 0.16 300)" }}
            />
            <div className="relative flex size-11 items-center justify-center rounded-xl bg-card/20 backdrop-blur">
              <HeartPulse className="size-6 text-primary-foreground" strokeWidth={2.2} />
            </div>
            <div className="relative">
              <p className="text-sm text-primary-foreground/80">{chamada}</p>
              <p className="mt-2 text-3xl font-semibold leading-tight text-primary-foreground">
                {destaque}
              </p>
            </div>
          </div>

          {/* Formulário */}
          <div className="flex flex-col justify-center px-4 py-8 sm:px-10">
            <Link to="/" className="mb-6 inline-flex w-fit">
              <img
                src={logoCajamar.url}
                alt="Prefeitura de Cajamar"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">{titulo}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{descricao}</p>
            <div className="mt-6">{children}</div>
            <div className="mt-6 text-center text-sm text-muted-foreground">{rodape}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
