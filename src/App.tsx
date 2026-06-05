/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TrendingDown, 
  Plus, 
  RefreshCw, 
  AlertCircle,
  Grid,
  LogOut
} from 'lucide-react';
import { Conta, CategoriaDespesa } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Contas from './components/Contas';
import AddExpenseModal from './components/AddExpenseModal';

export default function App() {
  const [user, setUser] = useState<string | null>(() => {
    return localStorage.getItem('contas_user');
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'contas'>('dashboard');
  const [contas, setContas] = useState<Conta[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [initError, setInitError] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingConta, setEditingConta] = useState<Conta | null>(null);
  const [storageType, setStorageType] = useState<string>('Local File');

  // Trigger loading accounts immediately when logged in
  useEffect(() => {
    if (user) {
      fetchContas();
      fetchServerInfo();
    }
  }, [user]);

  const fetchServerInfo = async () => {
    try {
      const res = await fetch('/api/info');
      if (res.ok) {
        const info = await res.json();
        setStorageType(info.storage || 'Local File');
      }
    } catch {
      setStorageType('Local File');
    }
  };

  const fetchContas = async () => {
    setLoading(true);
    setInitError('');
    try {
      const res = await fetch('/api/contas');
      if (!res.ok) {
        throw new Error('Não foi possível carregar as contas do servidor.');
      }
      const data = await res.json();
      setContas(data);
    } catch (err: any) {
      console.error(err);
      setInitError('Houve um erro conectando ao backend. Verifique se o servidor está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = (username: string) => {
    setUser(username);
    localStorage.setItem('contas_user', username);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('contas_user');
  };

  // Add new account
  const handleAddConta = async (expenseData: {
    nome: string;
    valor: number;
    categoria: CategoriaDespesa;
    recorrente: boolean;
    parcelado: boolean;
    total_parcelas?: number;
  }) => {
    try {
      const res = await fetch('/api/contas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData),
      });

      if (!res.ok) {
        throw new Error('Erro ao salvar nova despesa no servidor.');
      }

      await fetchContas();
    } catch (err: any) {
      alert(err.message || 'Erro de rede ao adicionar conta.');
      throw err;
    }
  };

  // Edit existing account
  const handleEditConta = async (id: string | number, expenseData: {
    nome: string;
    valor: number;
    categoria: CategoriaDespesa;
    recorrente: boolean;
    parcelado: boolean;
    parcela_atual?: number;
    total_parcelas?: number;
  }) => {
    try {
      const res = await fetch(`/api/contas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseData),
      });

      if (!res.ok) {
        throw new Error('Erro ao salvar edições no servidor.');
      }

      await fetchContas();
    } catch (err: any) {
      alert(err.message || 'Erro de rede ao salvar edições.');
      throw err;
    }
  };

  // Toggle paid status
  const handleToggleStatus = async (id: string | number) => {
    // Optimistic status toggle
    setContas(prev => 
      prev.map(c => c.id === id ? { ...c, status: c.status === 'Pago' ? 'Pendente' : 'Pago' } : c)
    );

    try {
      const res = await fetch(`/api/contas/${id}/toggle`, {
        method: 'PATCH'
      });

      if (!res.ok) {
        throw new Error('Falha ao atualizar status da conta.');
      }
      await fetchContas();
    } catch (err: any) {
      alert(err.message || 'Erro ao sincronizar status.');
      fetchContas(); // Rollback
    }
  };

  // Delete account
  const handleDeleteConta = async (id: string | number) => {
    try {
      // Optimistic delete
      setContas(prev => prev.filter(c => c.id !== id));

      const res = await fetch(`/api/contas/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error('Falha ao remover a conta.');
      }
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir conta.');
      fetchContas(); // Sync/rollback
    }
  };

  // Opens modal in Edit mode
  const handleOpenEdit = (conta: Conta) => {
    setEditingConta(conta);
    setIsAddModalOpen(true);
  };

  // Opens modal in Add mode
  const handleOpenAdd = () => {
    setEditingConta(null);
    setIsAddModalOpen(true);
  };

  // If user is not authenticated, render Login Form
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div 
      className="flex h-screen overflow-hidden bg-slate-50 font-sans"
      id="app-container-root"
    >
      {/* MAIN CONTENT AREA - FULL WIDTH */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-slate-50 relative">
        
        {/* Responsive Header / Minimalist Top Bar */}
        <header className="h-16 min-h-[64px] bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-8 z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
                <img src="/logo.svg" alt="Logo" className="w-5 h-5 opacity-80" referrerPolicy="no-referrer" />
              </div>
              <h1 className="text-sm md:text-base font-black text-slate-800 uppercase tracking-widest hidden md:block">
                Gerenciamento de Contas
              </h1>
            </div>

            {/* Top Navigation */}
            <nav className="flex items-center gap-2 ml-4 border-l border-slate-200 pl-4 md:pl-6">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3 py-1.5 rounded-lg transition-all text-[10px] md:text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  activeTab === 'dashboard' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
                title="Dashboard"
              >
                <TrendingDown className="w-3.5 h-3.5 md:w-4 md:h-4" />
                {activeTab === 'dashboard' && <span>Painel</span>}
              </button>
              
              <button
                onClick={() => setActiveTab('contas')}
                className={`flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3 py-1.5 rounded-lg transition-all text-[10px] md:text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  activeTab === 'contas' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
                title="Contas a Pagar"
              >
                <Grid className="w-3.5 h-3.5 md:w-4 md:h-4" />
                {activeTab === 'contas' && <span>Contas</span>}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            {/* User Profile / Logout */}
            <div className="flex items-center gap-2 md:gap-3 pl-3 md:pl-4 border-l border-slate-200">
               <div 
                  className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-bold text-[9px] md:text-[10px] ring-1 ring-blue-200"
                  title={`Logado como: ${user}`}
                >
                  {user.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-6 h-6 md:w-7 md:h-7 flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-red-500 rounded-full transition-colors cursor-pointer"
                  title="Sair"
                >
                  <LogOut className="w-3 h-3 md:w-3.5 md:h-3.5 ml-0.5" />
                </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content Engine */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="w-full max-w-[1600px] mx-auto">
            {initError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 animate-pulse">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="text-xs text-red-700 font-medium">
                  <span className="font-bold">Estatuto de Conexão:</span> {initError}
                  <button onClick={fetchContas} className="block underline mt-2 font-bold cursor-pointer text-red-900">
                    Tentar reconectar agora
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'dashboard' && (
              <Dashboard contas={contas} onOpenAddModal={handleOpenAdd} storageType={storageType} />
            )}

            {activeTab === 'contas' && (
              <Contas 
                contas={contas}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDeleteConta}
                onEditTrigger={handleOpenEdit}
                storageType={storageType}
              />
            )}
          </div>
        </div>

        {/* GLOBAL FAB - BOTTOM RIGHT (Floating above all content) */}
        <button
          onClick={handleOpenAdd}
          className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 md:w-16 md:h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-2xl shadow-blue-600/40 border-4 border-white transition-all transform hover:scale-105 active:scale-95 cursor-pointer z-50"
          title="Nova Conta"
        >
          <Plus className="w-7 h-7 stroke-[3px]" />
        </button>

      </main>

      {/* MODAL */}
      <AddExpenseModal 
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingConta(null);
        }}
        onAdd={handleAddConta}
        onEdit={handleEditConta}
        editConta={editingConta}
      />
    </div>
  );
}
