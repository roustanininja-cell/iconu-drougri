"use client";

import { useState } from "react";
import { KeyRound, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

/**
 * Page de réinitialisation du mot de passe.
 * Envoie une demande à /api/auth/reset-password : par sécurité, un message
 * de confirmation générique est toujours affiché, que l'email existe ou non.
 */
export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted px-4 dark:bg-dark-bg">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500 text-white shadow-card">
            <KeyRound size={22} />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Mot de passe oublié</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Recevez un lien de réinitialisation par email.
          </p>
        </div>

        <div className="card p-6">
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <CheckCircle2 className="text-primary-500" size={32} />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Si un compte existe pour cette adresse, un email de réinitialisation vient d'être envoyé.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="label-field">
                  Adresse email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="prenom.nom@iconu-drougri.com"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                Envoyer le lien
              </button>
            </form>
          )}

          <Link
            href="/login"
            className="mt-4 flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-primary-600"
          >
            <ArrowLeft size={14} /> Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
