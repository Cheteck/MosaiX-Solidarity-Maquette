/**
 * Offline-First Action Queue for Solidarity (@apps/solidarity)
 * Strictly aligned with apps/solidarity/responsibilities.md §2.9 & §8:
 * - Stable UUID `id`
 * - Monotonic local sequence `localSeq`
 * - Deduplication via `idempotencyKey`
 * - Failure handling & retry mechanics
 * - Append-only corrective reconciliation (jamais de réécriture destructive)
 */

import { globalAuditTrail } from './merkleAudit';
import { globalIdempotencyRegistry } from './rulesEngine';

export type OfflineActionType = 
  | 'DECLARE_NEED' 
  | 'PLEDGE_DONATION' 
  | 'ALLOCATE_STOCK'
  | 'CONFIRM_DISTRIBUTION'
  | 'RECORD_CHECKIN'
  | 'CORRECTIVE_EVENT';

export type OfflineActionStatus = 'PENDING' | 'SYNCED' | 'FAILED' | 'RETRYING';

export interface OfflineAction {
  id: string; // Stable UUID v4
  localSeq: number; // Monotonically increasing local counter
  idempotencyKey: string; // Anti-duplicate replaying key
  type: OfflineActionType;
  payload: any;
  timestamp: string;
  status: OfflineActionStatus;
  retryCount: number;
  lastError?: string;
  syncedAt?: string;
}

const STORAGE_KEY = 'solidarity_offline_actions_v2';
const SEQ_STORAGE_KEY = 'solidarity_offline_seq_v2';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export class OfflineActionQueue {
  private queue: OfflineAction[] = [];
  private currentSeq: number = 0;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        this.queue = JSON.parse(data);
      }
      const seq = localStorage.getItem(SEQ_STORAGE_KEY);
      if (seq) {
        this.currentSeq = parseInt(seq, 10) || 0;
      }
    } catch {
      this.queue = [];
      this.currentSeq = 0;
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.queue));
      localStorage.setItem(SEQ_STORAGE_KEY, String(this.currentSeq));
    } catch {
      // LocalStorage fallback
    }
  }

  public enqueue(type: OfflineActionType, payload: any, customIdempotencyKey?: string): OfflineAction {
    this.currentSeq += 1;
    const actionId = generateUUID();
    const idempotencyKey = customIdempotencyKey || `idem-${actionId}-${Date.now()}`;

    const action: OfflineAction = {
      id: actionId,
      localSeq: this.currentSeq,
      idempotencyKey,
      type,
      payload,
      timestamp: new Date().toISOString(),
      status: 'PENDING',
      retryCount: 0
    };

    this.queue.push(action);
    this.saveToStorage();

    // Journalisation immédiate dans l'arbre Merkle local
    globalAuditTrail.append(
      `OFFLINE_${type}`,
      action.id,
      'OFFLINE_LOCAL_NODE',
      `Seq #${action.localSeq} [${action.idempotencyKey.slice(0, 12)}...] ${JSON.stringify(payload).slice(0, 80)}`
    );

    return action;
  }

  public getPendingCount(): number {
    return this.queue.filter(a => a.status === 'PENDING' || a.status === 'FAILED' || a.status === 'RETRYING').length;
  }

  public getPendingActions(): OfflineAction[] {
    return this.queue.filter(a => a.status !== 'SYNCED');
  }

  public getAllActions(): OfflineAction[] {
    return [...this.queue];
  }

  /**
   * Rejoue les actions en attente selon l'ordre strict de localSeq.
   * Gère l'idempotence et les échecs éventuels sans réécriture.
   */
  public syncAll(simulateNetworkFlake: boolean = false): {
    syncedCount: number;
    failedCount: number;
    skippedCount: number;
  } {
    let synced = 0;
    let failed = 0;
    let skipped = 0;

    // Trier strictement par localSeq pour garantir la causalité
    const pending = this.queue
      .filter(a => a.status !== 'SYNCED')
      .sort((a, b) => a.localSeq - b.localSeq);

    for (const action of pending) {
      // 1. Simulation d'incident réseau temporaire pour test
      if (simulateNetworkFlake && Math.random() < 0.25) {
        action.status = 'FAILED';
        action.retryCount += 1;
        action.lastError = 'Connexion relais satellitaire instable (timeout 504)';
        failed++;
        continue;
      }

      // 2. Détection rejeu idempotent
      if (globalIdempotencyRegistry.has(action.idempotencyKey)) {
        action.status = 'SYNCED';
        action.syncedAt = new Date().toISOString();
        skipped++;
        globalAuditTrail.append(
          `IDEMPOTENT_REPLAY_DETECTED`,
          action.id,
          'NETWORK_SYNC_GATEWAY',
          `Seq #${action.localSeq} clé ${action.idempotencyKey} déjà traitée sans re-mutation (§8)`
        );
        continue;
      }

      // 3. Réconciliation normale vers le registre national
      action.status = 'SYNCED';
      action.syncedAt = new Date().toISOString();
      globalIdempotencyRegistry.record(action.idempotencyKey, { processedAt: action.syncedAt });
      synced++;

      globalAuditTrail.append(
        `SYNC_COMMITTED_${action.type}`,
        action.id,
        'NETWORK_SYNC_GATEWAY',
        `Seq #${action.localSeq} réconcilié vers registre national BAC (${action.type})`
      );
    }

    this.saveToStorage();
    return { syncedCount: synced, failedCount: failed, skippedCount: skipped };
  }

  public retryAction(actionId: string): boolean {
    const action = this.queue.find(a => a.id === actionId);
    if (!action) return false;
    action.status = 'RETRYING';
    action.retryCount += 1;
    this.saveToStorage();
    return true;
  }

  public clear() {
    this.queue = [];
    this.currentSeq = 0;
    this.saveToStorage();
  }
}

export const globalOfflineQueue = new OfflineActionQueue();
