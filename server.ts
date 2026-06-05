/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

const familiaTatuSeed = [
  { nome: "Cemig", valor: 0, categoria: "Luz", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Copasa", valor: 0, categoria: "Água", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Celular Henrique", valor: 0, categoria: "Internet", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Cartão", valor: 914.00, categoria: "Cartão", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Academia", valor: 129.90, categoria: "Saúde", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Meire", valor: 600.00, categoria: "Outros", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Unimed", valor: 340.00, categoria: "Saúde", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Avet", valor: 120.00, categoria: "Outros", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Petlove", valor: 133.00, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 2, parcela_atual: 2 },
  { nome: "Época", valor: 74.88, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 8, parcela_atual: 6 },
  { nome: "Centauro", valor: 99.90, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 10, parcela_atual: 7 },
  { nome: "Stanley", valor: 23.80, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 10, parcela_atual: 7 },
  { nome: "Farmácia", valor: 60.13, categoria: "Saúde", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 3, parcela_atual: 2 },
  { nome: "Disney", valor: 46.90, categoria: "Assinaturas", status: "Pendente", recorrente: true, parcelado: false },
  { nome: "Havan", valor: 29.90, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 10, parcela_atual: 9 },
  { nome: "Compras bh", valor: 242.40, categoria: "Cartão", status: "Pendente", recorrente: false, parcelado: true, total_parcelas: 3, parcela_atual: 3 },
  { nome: "Aniversário Antônio, clube, celular", valor: 48.90, categoria: "Outros", status: "Pendente", recorrente: false, parcelado: false }
];

// Service management for Storage: Local JSON file
class DBService {
  private localFilePath = path.join(process.cwd(), 'contas.json');

  constructor() {
    console.log('📝 Running with JSON database (contas.json) persistence.');
  }

  async init() {
    const needsSeed = !fs.existsSync(this.localFilePath) || 
                      fs.readFileSync(this.localFilePath, 'utf-8').trim() === '[]' ||
                      fs.readFileSync(this.localFilePath, 'utf-8').trim() === '';
    
    if (needsSeed) {
      // Build seed representation
      const records = familiaTatuSeed.map((item, index) => ({
        id: index + 1,
        nome: item.nome,
        valor: item.valor,
        categoria: item.categoria,
        status: item.status,
        recorrente: item.recorrente,
        parcelado: item.parcelado,
        parcela_atual: item.parcela_atual || null,
        total_parcelas: item.total_parcelas || null,
        created_at: new Date().toISOString()
      }));
      fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
      console.log('✅ Seeded JSON accounts database local fallback with Família Tatu backup at contas.json');
    }
  }

  getStorageType() {
    return 'Local JSON File';
  }

  async getContas() {
    // fallback JSON
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async addConta(conta: any) {
    // Fallback JSON
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      const records = JSON.parse(data) as any[];
      const newConta = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        nome: conta.nome,
        valor: parseFloat(conta.valor),
        categoria: conta.categoria,
        status: conta.status || 'Pendente',
        recorrente: !!conta.recorrente,
        parcelado: !!conta.parcelado,
        parcela_atual: conta.parcela_atual || null,
        total_parcelas: conta.total_parcelas || null,
        created_at: new Date().toISOString()
      };
      records.unshift(newConta);
      fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
      return newConta;
    } catch {
      return conta;
    }
  }

  async editConta(id: string | number, updatedFields: any) {
    // Fallback JSON
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      let records = JSON.parse(data) as any[];
      const idx = records.findIndex(r => String(r.id) === String(id));
      if (idx !== -1) {
        const oldConta = records[idx];
        const isOldParcelado = !!oldConta.parcelado;
        const oldTotal = oldConta.total_parcelas;

        if (isOldParcelado && updatedFields.parcelado && updatedFields.total_parcelas) {
          const newTotal = parseInt(updatedFields.total_parcelas);
          const oldBaseNome = oldConta.nome.match(/^(.*?)\s+Parcela\s+\d+\/\d+$/i)?.[1]?.trim() || oldConta.nome.replace(/\s+Parcela\s+\d+\/\d+$/i, '').trim();
          const newBaseNome = updatedFields.nome.match(/^(.*?)\s+Parcela\s+\d+\/\d+$/i)?.[1]?.trim() || updatedFields.nome.replace(/\s+Parcela\s+\d+\/\d+$/i, '').trim();

          const oldBaseNomeLower = oldBaseNome.toLowerCase();

          // Helper to identify a sibling installment
          const isSibling = (sib: any) => {
            if (sib.categoria !== oldConta.categoria) return false;
            const sibName = (sib.nome || '').toLowerCase();
            return sibName === oldBaseNomeLower || sibName.startsWith(`${oldBaseNomeLower} parcela `);
          };

          if (newTotal < oldTotal) {
            // Remove siblings with installment progress greater than new limit
            records = records.filter(sib => {
              if (isSibling(sib) && sib.parcela_atual && sib.parcela_atual > newTotal) {
                return false;
              }
              return true;
            });
            // Update remaining ones
            records = records.map(sib => {
              if (isSibling(sib) && sib.parcela_atual && sib.parcela_atual <= newTotal) {
                return {
                  ...sib,
                  nome: `${newBaseNome} Parcela ${sib.parcela_atual}/${newTotal}`,
                  valor: parseFloat(updatedFields.valor),
                  categoria: updatedFields.categoria,
                  total_parcelas: newTotal
                };
              }
              return sib;
            });
          } else if (newTotal > oldTotal) {
            // Update existing remaining ones
            records = records.map(sib => {
              if (isSibling(sib) && sib.parcela_atual && sib.parcela_atual <= oldTotal) {
                return {
                  ...sib,
                  nome: `${newBaseNome} Parcela ${sib.parcela_atual}/${newTotal}`,
                  valor: parseFloat(updatedFields.valor),
                  categoria: updatedFields.categoria,
                  total_parcelas: newTotal
                };
              }
              return sib;
            });
            // Append new ones from oldTotal + 1 to newTotal
            for (let i = oldTotal + 1; i <= newTotal; i++) {
              records.unshift({
                id: Date.now() + Math.floor(Math.random() * 100000),
                nome: `${newBaseNome} Parcela ${i}/${newTotal}`,
                valor: parseFloat(updatedFields.valor),
                categoria: updatedFields.categoria,
                status: 'Pendente',
                recorrente: false,
                parcelado: true,
                parcela_atual: i,
                total_parcelas: newTotal,
                created_at: new Date().toISOString()
              });
            }
          } else {
            // Same total_parcelas, just edit basic details of all siblings
            records = records.map(sib => {
              if (isSibling(sib)) {
                return {
                  ...sib,
                  nome: sib.parcela_atual ? `${newBaseNome} Parcela ${sib.parcela_atual}/${newTotal}` : newBaseNome,
                  valor: parseFloat(updatedFields.valor),
                  categoria: updatedFields.categoria
                };
              }
              return sib;
            });
          }
          
          fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
          const updatedIdx = records.findIndex(r => String(r.id) === String(id));
          return updatedIdx !== -1 ? records[updatedIdx] : null;
        } else {
          // Standard update in-place
          records[idx] = {
            ...records[idx],
            nome: updatedFields.nome,
            valor: parseFloat(updatedFields.valor),
            categoria: updatedFields.categoria,
            recorrente: !!updatedFields.recorrente,
            parcelado: !!updatedFields.parcelado,
            parcela_atual: updatedFields.parcela_atual || null,
            total_parcelas: updatedFields.total_parcelas || null
          };
          fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
          return records[idx];
        }
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  }

  async toggleStatus(id: string | number) {
    // Fallback JSON
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      const records = JSON.parse(data) as any[];
      const idx = records.findIndex(r => String(r.id) === String(id));
      if (idx !== -1) {
        records[idx].status = records[idx].status === 'Pago' ? 'Pendente' : 'Pago';
        fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
        return records[idx];
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  }

  async deleteConta(id: string | number) {
    // Fallback JSON
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      let records = JSON.parse(data) as any[];
      const initialLength = records.length;
      records = records.filter(r => String(r.id) !== String(id));
      fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
      return records.length < initialLength;
    } catch {
      return false;
    }
  }

  async deduplicateContas() {
    let all: any[] = [];
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      all = JSON.parse(data);
    } catch (err) {
      console.error('❌ Error reading file for deduplication:', err);
    }

    if (all.length === 0) return 0;

    // Detect duplicates based on trimmed lowercase name and category only
    const grouped = new Map<string, any[]>();
    for (const item of all) {
      const nameKey = (item.nome || '').trim().toLowerCase();
      const catKey = (item.categoria || '').trim().toLowerCase();
      const key = `${nameKey}-${catKey}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(item);
    }

    const toDeleteIds: (string | number)[] = [];

    for (const [key, items] of grouped.entries()) {
      if (items.length > 1) {
        // Sort items by score: highest score first
        items.sort((a, b) => {
          const scoreA = (a.recorrente ? 10 : 0) + (a.parcelado ? 5 : 0) + (a.status === 'Pendente' ? 2 : 0) + (Number(a.id) * 0.00001);
          const scoreB = (b.recorrente ? 10 : 0) + (b.parcelado ? 5 : 0) + (b.status === 'Pendente' ? 2 : 0) + (Number(b.id) * 0.00001);
          return scoreB - scoreA;
        });

        // The first item in the sorted group is kept; all others are scheduled for deletion
        for (let i = 1; i < items.length; i++) {
          toDeleteIds.push(items[i].id);
        }
      }
    }

    if (toDeleteIds.length === 0) {
      return 0;
    }

    // Perform deletions
    try {
      const idsSet = new Set(toDeleteIds.map(String));
      const updated = all.filter(item => !idsSet.has(String(item.id)));
      fs.writeFileSync(this.localFilePath, JSON.stringify(updated, null, 2), 'utf-8');
    } catch (err) {
      console.error('❌ JSON file deduplication failed:', err);
    }

    return toDeleteIds.length;
  }

  async seedContas(contasArray: any[]) {
    // fallback JSON
    try {
      const records = contasArray.map((item, index) => ({
        id: index + 1,
        nome: item.nome,
        valor: parseFloat(item.valor as any),
        categoria: item.categoria,
        status: item.status || 'Pendente',
        recorrente: !!item.recorrente,
        parcelado: !!item.parcelado,
        parcela_atual: item.parcela_atual || null,
        total_parcelas: item.total_parcelas || null,
        created_at: new Date().toISOString()
      }));
      fs.writeFileSync(this.localFilePath, JSON.stringify(records, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('❌ Local file seed failed:', err);
      return false;
    }
  }

  async rolloverContas() {
    let all: any[] = [];
    try {
      const data = fs.readFileSync(this.localFilePath, 'utf-8');
      all = JSON.parse(data);
    } catch (err) {
      console.error('❌ Error reading file for rollover:', err);
      return 0;
    }

    if (all.length === 0) return 0;

    const zeroValueCategories = ['Cartão', 'Água', 'Luz', 'Internet'];
    const lowerZeroCategories = zeroValueCategories.map(c => c.toLowerCase());

    const updated = [];
    let rolloverCount = 0;

    for (const item of all) {
      if (item.recorrente) {
        // Rollover item: status back to Pendente
        const nextStatus = 'Pendente';
        const isZeroVal = lowerZeroCategories.includes((item.categoria || '').trim().toLowerCase()) || 
                          lowerZeroCategories.includes((item.nome || '').trim().toLowerCase()) ||
                          ['cartão', 'master', 'copasa', 'cemig'].includes((item.nome || '').trim().toLowerCase());
        
        const nextValue = isZeroVal ? 0 : item.valor;

        updated.push({
          ...item,
          status: nextStatus,
          valor: nextValue
        });
        rolloverCount++;
      } else {
        // Keep unpaid ones (Pendente) or all installment accounts
        if (item.status === 'Pendente' || item.parcelado) {
          updated.push(item);
        }
        // One-off paid accounts ('Pago') of previous month are archived (filtered out)
      }
    }

    // Save updated bills
    try {
      fs.writeFileSync(this.localFilePath, JSON.stringify(updated, null, 2), 'utf-8');
    } catch (err) {
      console.error('❌ JSON file rollover save failed:', err);
    }

    return rolloverCount;
  }
}

const db = new DBService();

async function bootstrap() {
  await db.init();
  
  // Proactively run deduplication on startup to clear any existing duplicates instantly
  try {
    const startupRemoved = await db.deduplicateContas();
    if (startupRemoved > 0) {
      console.log(`🧹 Done! Startup auto-deduplication removed ${startupRemoved} duplicate accounts.`);
    }
  } catch (err) {
    console.error('❌ Startup deduplication warning:', err);
  }

  // API Endpoints
  app.post('/api/contas/seed', async (req, res) => {
    try {
      await db.seedContas(familiaTatuSeed);
      res.json({ success: true, message: 'Banco de dados populado com a Família Tatu.' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/contas/deduplicate', async (req, res) => {
    try {
      const removedCount = await db.deduplicateContas();
      res.json({ success: true, message: `Deduplicação concluída! ${removedCount} contas duplicadas foram identificadas e apagadas com sucesso.`, removedCount });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/contas/rollover', async (req, res) => {
    try {
      const updatedCount = await db.rolloverContas();
      res.json({ success: true, message: `Virada de mês realizada! ${updatedCount} contas recorrentes foram migradas para o novo ciclo e as contas de Cartão, Água, Luz e Internet foram zeradas com sucesso.`, updatedCount });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/info', (req, res) => {
    res.json({
      storage: db.getStorageType(),
      time: new Date().toISOString()
    });
  });

  // Get list of contas
  app.get('/api/contas', async (req, res) => {
    try {
      const list = await db.getContas();
      res.json(list);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create an account (with automated stagger for installments!)
  app.post('/api/contas', async (req, res) => {
    try {
      const { nome, valor, categoria, recorrente, parcelado, total_parcelas } = req.body;
      
      if (!nome || !valor || !categoria) {
        res.status(400).json({ error: 'Campos nome, valor e categoria são obrigatórios.' });
        return;
      }

      const results = [];

      if (parcelado && total_parcelas && total_parcelas > 1) {
        // Expand accounts to multiple installments
        for (let i = 1; i <= total_parcelas; i++) {
          const installmentAccount = {
            nome: `${nome} Parcela ${i}/${total_parcelas}`,
            valor: parseFloat((valor / total_parcelas).toFixed(2)),
            categoria,
            status: 'Pendente',
            recorrente: false,
            parcelado: true,
            parcela_atual: i,
            total_parcelas
          };
          const created = await db.addConta(installmentAccount);
          results.push(created);
        }
      } else {
        // Simple single account or month recurrence
        const simpleAccount = {
          nome,
          valor: parseFloat(valor),
          categoria,
          status: 'Pendente',
          recorrente: !!recorrente,
          parcelado: false
        };
        const created = await db.addConta(simpleAccount);
        results.push(created);
      }

      res.status(201).json(results);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Edit an existing account
  app.put('/api/contas/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, valor, categoria, recorrente, parcelado, parcela_atual, total_parcelas } = req.body;

      if (!nome || !valor || !categoria) {
        res.status(400).json({ error: 'Campos nome, valor e categoria são obrigatórios.' });
        return;
      }

      const updated = await db.editConta(id, {
        nome,
        valor,
        categoria,
        recorrente,
        parcelado,
        parcela_atual,
        total_parcelas
      });

      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Conta não encontrada para edição.' });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Toggle paid status
  app.patch('/api/contas/:id/toggle', async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await db.toggleStatus(id);
      if (updated) {
        res.json(updated);
      } else {
        res.status(404).json({ error: 'Conta não encontrada.' });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete an account
  app.delete('/api/contas/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const success = await db.deleteConta(id);
      if (success) {
        res.json({ success: true, message: 'Conta apagada com sucesso.' });
      } else {
        res.status(404).json({ error: 'Conta não encontrada para exclusão.' });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Serve static UI assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve our brand logo as root asset as fallback
    app.get('/logo.svg', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'logo.svg'));
    });
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Fallback to logo on root for assets in all modes
  app.get('/logo.svg', (req, res) => {
    const p = path.join(process.cwd(), 'public', 'logo.svg');
    if (fs.existsSync(p)) {
      res.sendFile(p);
    } else {
      res.status(404).send('Not Found');
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Accounts backend engine active at http://0.0.0.0:${PORT}`);
    console.log(`📡 Storage provider in service: ${db.getStorageType()}`);
  });
}

bootstrap().catch((err) => {
  console.error("Critical fail booting the backend database/Vite gateway:", err);
});
