/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  TrendingDown, 
  PiggyBank, 
  Layers, 
  ArrowUpRight, 
  Plus, 
  Activity, 
  Database,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { Conta, CategoriaDespesa } from '../types';

interface DashboardProps {
  contas: Conta[];
  onOpenAddModal: () => void;
  storageType: string;
}

export default function Dashboard({ contas, onOpenAddModal, storageType }: DashboardProps) {
  // Utility to format BRL
  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // 1. Calculations
  const stats = useMemo(() => {
    let pendingSum = 0;
    let paidSum = 0;
    contas.forEach((c) => {
      if (c.status === 'Pago') {
        paidSum += c.valor;
      } else {
        pendingSum += c.valor;
      }
    });
    return {
      totalPendente: pendingSum,
      totalPago: paidSum,
      totalGeral: pendingSum + paidSum
    };
  }, [contas]);

  // 2. Resumos visuais de maiores gastos (Sorted descending by value)
  const maioresGastos = useMemo(() => {
    return [...contas]
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 4);
  }, [contas]);

  // 3. Categorias que mais consomem orçamento
  const categoriaConsumo = useMemo(() => {
    const consumption: Record<CategoriaDespesa, number> = {
      'Água': 0,
      'Luz': 0,
      'Cartão': 0,
      'Transporte': 0,
      'Manuela': 0,
      'Ivone': 0,
      'Internet': 0,
      'Saúde': 0,
      'Outros': 0
    };

    contas.forEach(c => {
      const cat = c.categoria in consumption ? c.categoria : 'Outros';
      consumption[cat] += c.valor;
    });

    const list = Object.entries(consumption).map(([categoria, total]) => ({
      categoria: categoria as CategoriaDespesa,
      total
    }));

    // Sort by total descending
    return list.sort((a, b) => b.total - a.total);
  }, [contas]);

  // 4. Parcelas futuras (Installments with status equal to 'Pendente' or all future installments)
  const parcelasFuturas = useMemo(() => {
    return contas.filter(c => c.parcelado === true && c.status === 'Pendente');
  }, [contas]);

  // Get total consumption sum for percentage calculation
  const totalCategorySum = stats.totalGeral || 1;

  // UI styling map for categories
  const categoryStyles: Record<CategoriaDespesa, { color: string, barBg: string }> = {
    'Água': { color: 'text-cyan-600', barBg: 'bg-cyan-500' },
    'Luz': { color: 'text-amber-600', barBg: 'bg-amber-500' },
    'Cartão': { color: 'text-purple-600', barBg: 'bg-purple-500' },
    'Transporte': { color: 'text-indigo-600', barBg: 'bg-indigo-500' },
    'Manuela': { color: 'text-rose-600', barBg: 'bg-rose-500' },
    'Ivone': { color: 'text-emerald-600', barBg: 'bg-emerald-500' },
    'Internet': { color: 'text-sky-600', barBg: 'bg-sky-500' },
    'Saúde': { color: 'text-teal-600', barBg: 'bg-teal-500' },
    'Outros': { color: 'text-slate-600', barBg: 'bg-slate-500' }
  };

  return (
    <div className="space-y-4" id="dashboard-tab-content">
      
      {/* Title block */}
      <div className="flex items-center justify-between mb-0">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Metas & Estatísticas
          </h2>
        </div>
      </div>

      {/* BENTO GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

        {/* 1. HIGHLIGHT METRICS (Spans full width on desktop) */}
        <div 
          className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 bg-gradient-to-r from-[#1c398e] to-blue-800 rounded-2xl p-5 md:p-6 shadow-sm text-white border border-blue-800/50 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4"
          id="dashboard-highlight-card"
        >
          <div className="absolute right-[-10%] top-[-15%] w-64 h-64 rounded-full bg-blue-700/30 blur-3xl pointer-events-none"></div>
          <div className="absolute left-[20%] bottom-[-15%] w-48 h-48 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none"></div>

          <div className="relative z-10 space-y-1">
            <span className="text-[10px] items-center flex gap-2 font-bold uppercase tracking-widest text-blue-200">
              Volume Total Sob Gestão
              {stats.totalPendente > 0 && (
                <span className="flex h-2 w-2 relative" title="Existem contas em aberto">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              )}
            </span>
            <span className="text-3xl md:text-4xl font-black tracking-tight text-white block">
              {formatBRL(stats.totalGeral)}
            </span>
            
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] uppercase tracking-wider font-bold mt-2 pt-2 border-t border-blue-800/50">
              <span className="flex items-center gap-1.5 text-rose-100" title="Contas que exigem atenção">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                {formatBRL(stats.totalPendente)}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-100" title="Contas liquidadas">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                {formatBRL(stats.totalPago)}
              </span>
            </div>
          </div>

          <div className="relative z-10 hidden md:block opacity-20">
            <Activity className="w-20 h-20 text-white" />
          </div>
        </div>

        {/* 2. RESUMOS VISUAIS DE MAIORES GASTOS (Takes 1 column out of 3/4) */}
        <div className="col-span-1 md:col-span-1 lg:col-span-1 xl:col-span-1 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
              Gastos TOP
            </h3>
          </div>

          {maioresGastos.length === 0 ? (
            <div className="my-auto text-center py-8 text-slate-400 text-xs font-medium">
              Nenhuma despesa.
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {maioresGastos.map((c) => {
                const style = categoryStyles[c.categoria] || categoryStyles['Outros'];
                return (
                  <div key={c.id} className="p-2.5 bg-slate-50/50 rounded-xl border border-slate-100 flex items-center justify-between gap-3 transition-colors hover:bg-white hover:border-slate-200">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{c.nome}</p>
                      <span className={`inline-block text-[9px] font-bold ${style.color} uppercase tracking-wider`}>
                        {c.categoria}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-slate-900">{formatBRL(c.valor)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. CATEGORIAS QUE MAIS CONSOMEM ORÇAMENTO (Takes remaining columns) */}
        <div className="col-span-1 md:col-span-1 lg:col-span-2 xl:col-span-3 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <PiggyBank className="w-3.5 h-3.5 text-blue-900" />
              Consumo por Categoria
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 flex-1 content-start">
            {categoriaConsumo.map((catObj) => {
              const perc = Math.round((catObj.total / totalCategorySum) * 100);
              const style = categoryStyles[catObj.categoria] || categoryStyles['Outros'];

              return (
                <div key={catObj.categoria} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-800 tracking-wider uppercase">{catObj.categoria}</span>
                    <span className="text-slate-600 font-bold">
                      {formatBRL(catObj.total)} <span className="text-[9px] text-slate-400 font-medium ml-1">({perc}%)</span>
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${style.barBg} transition-all duration-500`}
                      style={{ width: `${Math.max(perc, 1)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. PARCELAS FUTURAS (Full width bottom row) */}
        <div className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              Parcelas Futuras
            </h3>
            {parcelasFuturas.length > 0 && (
              <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-pulse"></span>
                {parcelasFuturas.length}
              </span>
            )}
          </div>

          {parcelasFuturas.length === 0 ? (
            <div className="p-6 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 my-auto">
              <AlertCircle className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-bold">Sem parcelamentos pendentes neste período.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {parcelasFuturas.map((c) => {
                const style = categoryStyles[c.categoria] || categoryStyles['Outros'];
                return (
                  <div key={c.id} className="p-3 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col justify-between hover:border-slate-200 hover:shadow-sm transition-all h-24">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border tracking-wider bg-white ${style.color}`}>
                          {c.categoria}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-slate-800 mt-1.5 truncate">{c.nome}</p>
                    </div>

                    <div className="flex items-end justify-between pt-1">
                      <div>
                        <span className="text-[8px] font-bold uppercase text-slate-400 block tracking-widest">Parcela</span>
                        <span className="text-[10px] font-black text-indigo-600 block leading-none mt-0.5">
                          {c.parcela_atual || 1} de {c.total_parcelas || 1}
                        </span>
                      </div>
                      <span className="text-xs font-black text-slate-900">
                        {formatBRL(c.valor)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
