/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CategoriaDespesa = 'Água' | 'Luz' | 'Cartão' | 'Transporte' | 'Manuela' | 'Ivone' | 'Internet' | 'Saúde' | 'Outros';

export interface Conta {
  id: string | number;
  nome: string;
  valor: number;
  categoria: CategoriaDespesa;
  status: 'Pendente' | 'Pago';
  recorrente: boolean;
  parcelado: boolean;
  parcela_atual?: number;
  total_parcelas?: number;
  created_at?: string;
}

export interface ExpenseSummary {
  totalPendente: number;
  totalPago: number;
  totalGeral: number;
  proximasContas: Conta[];
}
