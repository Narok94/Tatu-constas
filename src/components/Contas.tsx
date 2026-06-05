/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  Layers, 
  HelpCircle,
  Database,
  Grid
} from 'lucide-react';
import { Conta, CategoriaDespesa } from '../types';

interface ContasProps {
  contas: Conta[];
  onToggleStatus: (id: string | number) => Promise<void>;
  onDelete: (id: string | number) => Promise<void>;
  onEditTrigger: (conta: Conta) => void;
  storageType: string;
}

export default function Contas({ 
  contas, 
  onToggleStatus, 
  onDelete, 
  onEditTrigger,
  storageType
}: ContasProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Pendente' | 'Pago'>('Todos');

  // Format currencies BRL
  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Filter and sort items based on Category, Status & Searching terms
  const filteredContas = useMemo(() => {
    const filtered = contas.filter(c => {
      // 1. Status Filter
      if (statusFilter === 'Pendente' && c.status !== 'Pendente') return false;
      if (statusFilter === 'Pago' && c.status !== 'Pago') return false;

      // 2. Category Filter
      if (selectedCategory !== 'Todas' && c.categoria !== selectedCategory) return false;

      // 3. Search Term
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        const matchesName = c.nome.toLowerCase().includes(term);
        const matchesCat = c.categoria.toLowerCase().includes(term);
        if (!matchesName && !matchesCat) return false;
      }

      return true;
    });

    // Sort so Pendente comes first, Pago comes last. For equal status, show newer ones (higher ID) on top.
    return [...filtered].sort((a, b) => {
      if (a.status === 'Pendente' && b.status === 'Pago') return -1;
      if (a.status === 'Pago' && b.status === 'Pendente') return 1;
      
      const idA = typeof a.id === 'number' ? a.id : Number(a.id) || 0;
      const idB = typeof b.id === 'number' ? b.id : Number(b.id) || 0;
      return idB - idA;
    });
  }, [contas, statusFilter, selectedCategory, searchTerm]);

  const categoriesList = ['Todas', 'Água', 'Luz', 'Cartão', 'Transporte', 'Manuela', 'Ivone', 'Internet', 'Saúde', 'Outros'];

  // Styling properties per category for badge
  const categoryThemes: Record<CategoriaDespesa, { bg: string, text: string, border: string }> = {
    'Água': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-100' },
    'Luz': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    'Cartão': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-100' },
    'Transporte': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-100' },
    'Manuela': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-100' },
    'Ivone': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
    'Internet': { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-100' },
    'Saúde': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-100' },
    'Outros': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' },
  };

  return (
    <div className="space-y-4" id="contas-tab-content">
      {/* HEADER & FILTERS - COMPACT LINE */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 w-full">
        {/* Status Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex bg-slate-200/50 p-0.5 rounded-lg shrink-0">
            {(['Todos', 'Pendente', 'Pago'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2 py-1 text-[9px] font-bold uppercase rounded-md transition-all tracking-wider ${
                  statusFilter === status 
                    ? 'bg-white text-blue-800 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[120px] shrink-0">
          <Search className="absolute inset-y-0 left-0 pl-2.5 h-full w-3.5 text-slate-400 flex items-center justify-center pointer-events-none" />
          <input
            id="contas-search-input"
            type="text"
            placeholder="Buscar despesa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-blue-500 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all"
          />
        </div>

        {/* Category List (Invisible Select) */}
        <div className="flex items-center shrink-0 relative hover:bg-slate-50 rounded-lg transition-colors p-1 group">
           <select
             value={selectedCategory}
             onChange={(e) => setSelectedCategory(e.target.value)}
             className="appearance-none pl-6 pr-4 py-1 bg-transparent text-xs text-slate-600 font-bold uppercase tracking-wider focus:outline-none cursor-pointer z-10 relative"
           >
             {categoriesList.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
             ))}
           </select>
           <div className="absolute inset-y-0 left-1 flex items-center pointer-events-none">
              <Filter className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 transition-colors" />
           </div>
        </div>
      </div>

      {/* COMPACT GRID */}
      <div 
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
        id="expenses-strict-grid"
      >
        {filteredContas.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl p-8 text-center border border-slate-200 shadow-sm">
            <Grid className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Nenhum registro encontrado</h4>
          </div>
        ) : (
          filteredContas.map((item) => {
            const theme = categoryThemes[item.categoria] || categoryThemes['Outros'];
            
            return (
              <div
                key={item.id}
                id={`card-grid-item-${item.id}`}
                className={`rounded-xl p-2.5 border flex flex-col justify-between transition-all duration-200 min-h-[110px] ${
                  item.status === 'Pago' 
                    ? 'bg-slate-50/50 border-slate-200 opacity-60 grayscale' 
                    : 'bg-white border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                {/* 1. Header category and special badges */}
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className={`px-1.5 py-0.5 text-[8px] font-black rounded uppercase tracking-wider border leading-none ${theme.bg} ${theme.text} ${theme.border}`}>
                    {item.categoria}
                  </span>
                  
                  <div className="flex gap-1 shrink-0">
                    {item.recorrente && (
                      <span className="w-4 h-4 bg-blue-50 text-blue-600 rounded flex items-center justify-center font-black border border-blue-100" title="Mensal Recorrente">
                        <RefreshCw className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {item.parcelado && (
                      <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded flex items-center justify-center font-black text-[8px] border border-indigo-100" title={`Parcela: ${item.parcela_atual}/${item.total_parcelas}`}>
                        {item.parcela_atual}/{item.total_parcelas}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Compact Content: Nome in focus, Value below */}
                <div className="flex-1 flex flex-col justify-center min-w-0 py-0.5">
                  <h3 
                    className={`text-xs font-bold tracking-tight leading-snug line-clamp-2 ${
                      item.status === 'Pago' ? 'text-slate-400 line-through' : 'text-slate-800'
                    }`}
                    title={item.nome}
                  >
                    {item.nome}
                  </h3>
                  
                  <p className={`text-sm font-black tracking-tight mt-0.5 leading-none ${
                    item.status === 'Pago' ? 'text-slate-400' : 'text-slate-900'
                  }`}>
                    {formatBRL(item.valor)}
                  </p>
                </div>

                {/* 3. Bottom discrete action bar */}
                <div className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-slate-100">
                  <button
                    id={`grid-toggle-status-${item.id}`}
                    onClick={() => onToggleStatus(item.id)}
                    className={`px-2 py-1 text-[9px] font-black uppercase text-center tracking-wider transition-all rounded-md cursor-pointer flex-1 ${
                      item.status === 'Pendente'
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100'
                        : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100'
                    }`}
                  >
                    {item.status === 'Pendente' ? 'Pagar' : 'Estornar'}
                  </button>

                  <button
                    id={`grid-edit-btn-${item.id}`}
                    onClick={() => onEditTrigger(item)}
                    className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-all cursor-pointer shrink-0"
                    title="Editar"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>

                  <button
                    id={`grid-delete-btn-${item.id}`}
                    onClick={() => {
                      if (confirm(`Excluir conta "${item.nome}" definitivamente?`)) {
                        onDelete(item.id);
                      }
                    }}
                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all cursor-pointer shrink-0"
                    title="Excluir"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
