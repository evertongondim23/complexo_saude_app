import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — Painel de Saúde de Cajamar" },
      {
        name: "description",
        content:
          "Cadastre-se com e-mail e senha para acompanhar os indicadores de saúde pública de Cajamar.",
      },
      { property: "og:title", content: "Criar conta — Painel de Saúde de Cajamar" },
      {
        property: "og:description",
        content: "Crie seu acesso ao painel de indicadores de saúde de Cajamar.",
      },
    ],
  }),
  component: CadastroPage,
});

const schema = z.object({
  nomeCompleto: z.string().trim().min(3, "Informe seu nome completo").max(120),
  cargo: z.string().trim().max(120).optional(),
  email: z.string().trim().email("Informe um e-mail válido").max(255),
  senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres").max(72),
});

function CadastroPage() {
  const navigate = useNavigate();
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [cargo, setCargo] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    const parsed = schema.safeParse({ nomeCompleto, cargo, email, senha });
    if (!parsed.success) {
      setErro(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }

    setCarregando(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.senha,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          nome_completo: parsed.data.nomeCompleto,
          cargo: parsed.data.cargo ?? "",
        },
      },
    });
    setCarregando(false);

    if (error) {
      setErro(
        error.message.toLowerCase().includes("already")
          ? "Este e-mail já possui cadastro."
          : "Não foi possível concluir o cadastro. Tente novamente.",
      );
      return;
    }

    if (data.session) {
      navigate({ to: "/" });
      return;
    }
    navigate({ to: "/login" });
  }

  return (
    <AuthLayout
      titulo="Criar uma conta"
      descricao="Cadastre-se para acompanhar tempos de espera, IEGM, atestados e ODS 3."
      chamada="Você pode facilmente"
      destaque="Acompanhar a saúde municipal com dados públicos e atualizados."
      rodape={
        <>
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nome">Nome completo</Label>
          <Input
            id="nome"
            autoComplete="name"
            placeholder="Maria da Silva"
            value={nomeCompleto}
            onChange={(e) => setNomeCompleto(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cargo">Cargo / Secretaria (opcional)</Label>
          <Input
            id="cargo"
            placeholder="Secretaria Municipal de Saúde"
            value={cargo}
            onChange={(e) => setCargo(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Seu e-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nome@cajamar.sp.gov.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="senha">Senha</Label>
          <div className="relative">
            <Input
              id="senha"
              type={mostrarSenha ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha((v) => !v)}
              aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {mostrarSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {erro && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{erro}</p>
        )}

        <Button type="submit" disabled={carregando} className="w-full bg-brand-gradient">
          {carregando && <Loader2 className="mr-2 size-4 animate-spin" />}
          Começar agora
        </Button>
      </form>
    </AuthLayout>
  );
}
