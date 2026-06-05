/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, DollarSign, Tag, RefreshCw, Layers, Edit3 } from 'lucide-react';
import { CategoriaDespesa, Conta } from '../types';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (expenseData: {
    nome: string;
    valor: number;
    categoria: CategoriaDespesa;
    recorrente: boolean;
    parcelado: boolean;
    total_parcelas?: number;
  }) => Promise<void>;
  onEdit?: (id: string | number, expenseData: {
    nome: string;
    valor: number;
    categoria: CategoriaDespesa;
    recorrente: boolean;
    parcelado: boolean;
    parcela_atual?: number;
    total_parcelas?: number;
  }) => Promise<void>;
  editConta?: Conta | null;
}

export default function AddExpenseModal({ isOpen, onClose, onAdd, onEdit, editConta }: AddExpenseModalProps) {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState<CategoriaDespesa>('Outros');
  const [recorrente, setRecorrente] = useState(false);
  const [parcelado, setParcelado] = useState(false);
  const [totalParcelas, setTotalParcelas] = useState('2');
  const [parcelaAtual, setParcelaAtual] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!editConta;

  // React to editing data changes
  useEffect(() => {
    if (isOpen) {
      if (editConta) {
        setNome(editConta.nome);
        setValor(String(editConta.valor));
        setCategoria(editConta.categoria);
        setRecorrente(editConta.recorrente);
        setParcelado(editConta.parcelado);
        setTotalParcelas(editConta.total_parcelas ? String(editConta.total_parcelas) : '2');
        setParcelaAtual(editConta.parcela_atual ? String(editConta.parcela_atual) : '1');
      } else {
        // Reset to initial
        setNome('');
        setValor('');
        setCategoria('Outros');
        setRecorrente(false);
        setParcelado(false);
        setTotalParcelas('2');
        setParcelaAtual('1');
      }
      setError('');
    }
  }, [isOpen, editConta]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nome.trim()) {
      setError('Por favor, informe o nome da despesa.');
      return;
    }

    const valorNum = parseFloat(valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      setError('Por favor, insira um valor válido maior que zero.');
      return;
    }

    let parsedTotalParcelas: number | undefined = undefined;
    let parsedParcelaAtual: number | undefined = undefined;
    if (parcelado) {
      parsedTotalParcelas = parseInt(totalParcelas);
      if (isNaN(parsedTotalParcelas) || parsedTotalParcelas < 2) {
        setError('Para contas parceladas, insira um mínimo de 2 parcelas.');
        return;
      }
      if (isEditing) {
        parsedParcelaAtual = parseInt(parcelaAtual);
        if (isNaN(parsedParcelaAtual) || parsedParcelaAtual < 1 || parsedParcelaAtual > parsedTotalParcelas) {
          setError('A parcela atual deve ser entre 1 e o total de parcelas.');
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      if (isEditing && onEdit && editConta) {
        await onEdit(editConta.id, {
          nome: nome.trim(),
          valor: valorNum,
          categoria,
          recorrente: recorrente && !parcelado,
          parcelado,
          parcela_atual: parsedParcelaAtual,
          total_parcelas: parsedTotalParcelas,
        });
      } else {
        await onAdd({
          nome: nome.trim(),
          valor: valorNum,
          categoria,
          recorrente: recorrente && !parcelado, // Mutual exclusivity
          parcelado,
          total_parcelas: parsedTotalParcelas,
        });
      }

      // Reset
      setNome('');
      setValor('');
      setCategoria('Outros');
      setRecorrente(false);
      setParcelado(false);
      setTotalParcelas('2');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar despesa. Certifique-se de que o backend está funcionando.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleParceladoChange = (checked: boolean) => {
    setParcelado(checked);
    if (checked) {
      setRecorrente(false); // Mutual exclusivity
    }
  };

  const handleRecorrenteChange = (checked: boolean) => {
    setRecorrente(checked);
    if (checked) {
      setParcelado(false); // Mutual exclusivity
    }
  };

  const categorias: CategoriaDespesa[] = [
    'Água',
    'Luz',
    'Cartão',
    'Transporte',
    'Manuela',
    'Ivone',
    'Internet',
    'Saúde',
    'Outros'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs md:p-6">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all border border-slate-100 flex flex-col max-h-[90vh]"
        id="add-account-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              {isEditing ? <Edit3 className="w-5 h-5 text-blue-900" /> : null}
              {isEditing ? 'Editar Conta' : 'Nova Conta a Pagar'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Preencha os dados básicos da conta financeira</p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Fechar"
            id="modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="overflow-y-auto p-6 space-y-5 flex-1">
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600 font-medium">
                {error}
              </div>
            )}

            {/* Nome */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <span>Nome da Despesa</span>
              </label>
              <input
                id="field-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Aluguel, Supermercado, etc."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all"
                disabled={submitting}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Valor */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-slate-400" />
                  <span>Valor (R$)</span>
                </label>
                <input
                  id="field-valor"
                  type="number"
                  step="0.01"
                  min="0"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all"
                  disabled={submitting}
                />
              </div>

              {/* Categoria */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-slate-400" />
                  <span>Categoria</span>
                </label>
                <select
                  id="field-categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as CategoriaDespesa)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all appearance-none cursor-pointer"
                  disabled={submitting}
                >
                  {categorias.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Recorrência e Parcelamento */}
            <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              {/* Recorrente Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  id="field-recorrente"
                  type="checkbox"
                  checked={recorrente}
                  onChange={(e) => handleRecorrenteChange(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 rounded border-slate-300 text-blue-900 focus:ring-blue-900 focus:ring-offset-0 cursor-pointer"
                  disabled={submitting}
                />
                <div className="text-sm">
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5 text-blue-900" />
                    Recorrente Mensal
                  </span>
                  <p className="text-xs text-slate-500">Repete automaticamente a cobrança para meses subsequentes.</p>
                </div>
              </label>

              {/* Parcelado Checkbox */}
              <label className="flex items-start gap-3 pt-2 cursor-pointer select-none border-t border-slate-100/80">
                <input
                  id="field-parcelado"
                  type="checkbox"
                  checked={parcelado}
                  onChange={(e) => handleParceladoChange(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 rounded border-slate-300 text-blue-900 focus:ring-blue-900 focus:ring-offset-0 cursor-pointer"
                  disabled={submitting}
                />
                <div className="text-sm w-full">
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-blue-900" />
                    Conta Parcelada
                  </span>
                  <p className="text-xs text-slate-500">Divide o valor criando parcelas controladas.</p>
                </div>
              </label>

              {/* Parcelas input (conditional) */}
              {parcelado && (
                <div className="pl-7 mt-2 pt-2 border-t border-dashed border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-blue-900 mb-1">
                        PARCELAS TOTAL
                      </label>
                      <input
                        id="field-total-parcelas"
                        type="number"
                        min="2"
                        max="120"
                        value={totalParcelas}
                        onChange={(e) => setTotalParcelas(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                        disabled={submitting}
                      />
                    </div>
                    {isEditing && (
                      <div>
                        <label className="block text-[10px] font-bold text-blue-900 mb-1">
                          PARCELA ATUAL
                        </label>
                        <input
                          id="field-parcela-atual"
                          type="number"
                          min="1"
                          max={totalParcelas}
                          value={parcelaAtual}
                          onChange={(e) => setParcelaAtual(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                          disabled={submitting}
                        />
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    {isEditing ? (
                      <span>Editando parcela {parcelaAtual} de {totalParcelas} de R$ {valor ? (parseFloat(valor)).toFixed(2) : '0.00'}.</span>
                    ) : (
                      <span>Serão criadas {totalParcelas} parcelas de <strong className="text-slate-800">R$ {valor ? (parseFloat(valor) / (parseInt(totalParcelas) || 1)).toFixed(2) : '0.00'}</strong> cada.</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 p-6 pt-4 border-t border-slate-100 bg-white shrink-0">
            <button
              id="modal-cancel-btn"
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-200 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              id="modal-submit-btn"
              type="submit"
              className="flex-1 px-4 py-3 bg-blue-900 hover:bg-blue-950 active:scale-98 text-white rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5 shadow-md disabled:opacity-75 cursor-pointer"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Salvando...</span>
                </>
              ) : (
                <span>{isEditing ? 'Atualizar Conta' : 'Confirmar Conta'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
