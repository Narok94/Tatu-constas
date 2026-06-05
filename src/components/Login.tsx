/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lock, User, AlertCircle, Sparkles } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setSubmitting(true);
    // Simulating slight bank-tier delay for satisfying visual feedbacks
    setTimeout(() => {
      // Direct hardcoded auth matching instructions exactly: "usuário: 'Tatu', senha: '9860'"
      if (username.trim().toLowerCase() === 'tatu' && password === '9860') {
        onLoginSuccess('Tatu');
      } else {
        setError('Usuário ou senha incorretos. Dica: Usuário "Tatu" e Senha "9860"');
        setSubmitting(false);
      }
    }, 600);
  };

  return (
    <div 
      className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 relative overflow-hidden"
      id="login-view-root"
    >
      {/* Visual background details to establish fine premium tone */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-900/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/5 blur-3xl pointer-events-none"></div>

      {/* Main card box */}
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-100 shadow-xl relative z-10">
        
        {/* Brand/Logo Layout */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 mb-4 bg-blue-50 p-2 rounded-2xl flex items-center justify-center shadow-inner border border-blue-100/50">
            {/* Same automatic SVG loaded directly */}
            <img 
              src="/logo.svg" 
              alt="Contas a Pagar Logo" 
              className="w-16 h-16 object-contain"
              referrerPolicy="no-referrer"
              id="login-logo"
            />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Contas a Pagar
          </h2>
          <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
            Sistema administrativo de despesas e regulação de fluxo de caixa
          </p>
        </div>

        {/* Demo notification alert banner to guide User */}
        <div className="mb-6 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
          <div className="p-1 rounded-lg bg-blue-100 text-blue-900 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs text-blue-900 leading-relaxed font-medium">
            <span className="font-bold">Acesso Administrativo:</span><br />
            Utilize o usuário <strong className="underline">Tatu</strong> e senha <strong className="underline">9860</strong> para autenticação direta.
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-600 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Usuário */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              Usuário
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Insira Tatu"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all"
                disabled={submitting}
              />
            </div>
          </div>

          {/* Senha */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                Senha de Acesso
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Insira 9860"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all"
                disabled={submitting}
              />
            </div>
          </div>

          {/* Submit Action Button */}
          <button
            id="login-submit-btn"
            type="submit"
            className="w-full mt-6 py-3.5 bg-blue-900 hover:bg-blue-950 active:scale-99 text-white font-semibold text-sm rounded-full transition-all shadow-md shadow-blue-900/10 hover:shadow-lg flex items-center justify-center gap-2"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                <span>Entrando...</span>
              </>
            ) : (
              <span>Entrar no Painel</span>
            )}
          </button>
        </form>
      </div>

      {/* Footer system details */}
      <span className="text-[10px] text-slate-400 font-mono mt-8 relative z-10 uppercase tracking-widest">
        Contas a Pagar Ledger v1.4.0
      </span>
    </div>
  );
}
