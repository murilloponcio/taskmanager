"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Resolver } from "react-hook-form";
import { apiRequest, ApiError } from "@/lib/api/client";
import { setAuthToken } from "@/lib/auth/token";
import {
  loginFormSchema,
  registerFormSchema,
} from "@/lib/validators/forms";
import type { AuthResponse } from "@/types/domain";
import { Button, Card, Input } from "@/components/ui/primitives";

type AuthFormProps =
  | {
      mode: "login";
    }
  | {
      mode: "register";
    };

type AuthFormValues = {
  name?: string;
  email: string;
  password: string;
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";

  const form = useForm<AuthFormValues>({
    resolver: zodResolver(isLogin ? loginFormSchema : registerFormSchema) as unknown as Resolver<AuthFormValues>,
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: AuthFormValues) {
    form.clearErrors("root");

    try {
      const data = await apiRequest<AuthResponse>(isLogin ? "/auth/login" : "/auth/register", {
        method: "POST",
        body: isLogin
          ? {
              email: values.email,
              password: values.password,
            }
          : values,
      });

      setAuthToken(data.token);
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      form.setError("root", {
        message: error instanceof ApiError ? error.message : "Nao foi possivel autenticar.",
      });
    }
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
          {isLogin ? "Entrar" : "Criar conta"}
        </p>
        <h1 className="text-2xl font-semibold text-[color:var(--foreground)]">
          {isLogin ? "Acesse seu workspace" : "Comece a organizar seus projetos"}
        </h1>
        <p className="text-sm text-[color:var(--muted)]">
          {isLogin
            ? "Use seu email e senha para abrir o dashboard."
            : "Cadastre-se para criar projetos, tarefas e colaborar com sua equipe."}
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        {!isLogin ? (
          <div className="space-y-2">
            <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="name">
              Nome
            </label>
            <Input id="name" placeholder="Seu nome" {...form.register("name" as const)} />
            <p className="text-sm text-rose-600">{form.formState.errors.name?.message}</p>
          </div>
        ) : null}

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="email">
            Email
          </label>
          <Input id="email" type="email" placeholder="voce@empresa.com" {...form.register("email")} />
          <p className="text-sm text-rose-600">{form.formState.errors.email?.message}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[color:var(--foreground)]" htmlFor="password">
            Senha
          </label>
          <Input id="password" type="password" placeholder="********" {...form.register("password")} />
          <p className="text-sm text-rose-600">{form.formState.errors.password?.message}</p>
        </div>

        <p className="text-sm text-rose-600">{form.formState.errors.root?.message}</p>

        <Button className="w-full" disabled={form.formState.isSubmitting} type="submit">
          {form.formState.isSubmitting ? "Enviando..." : isLogin ? "Entrar" : "Criar conta"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-[color:var(--muted)]">
        {isLogin ? "Ainda nao tem conta?" : "Ja possui conta?"}{" "}
        <Link className="font-semibold text-sky-600" href={isLogin ? "/register" : "/login"}>
          {isLogin ? "Cadastre-se" : "Entrar"}
        </Link>
      </p>
    </Card>
  );
}
