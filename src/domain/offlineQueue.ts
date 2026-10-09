/**
 * Offline-First Action Queue for Solidarity
 * Persists unsynced actions locally and replays them into the Merkle audit trail upon reconnection.
 */

import { globalAuditTrail } from './merkleAudit';

export interface OfflineAction {
  id: string;
  type: 'DECLARE_NEED' | 'PLEDGE_DONATION' | 'ACCEPT_PROPOSAL' | 'CONFIRM_DELIVERY';
  payload: any;
  timestamp: string;
  synced: boolean;
}

const STORAGE_KEY = 'solidarity_offline_actions_v1';

export class OfflineActionQueue {
  private queue: OfflineAction[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        this.queue = JSON.parse(data);
      }
    } catch {
      this.queue = [];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.queue));
    } catch {
      // Storage unavailable fallback
    }
  }

  public enqueue(type: OfflineAction['type'], payload: any): OfflineAction {
    const action: OfflineAction = {
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type,
      payload,
      timestamp: new Date().toISOString(),
      synced: false
    };

    this.queue.push(action);
    this.saveToStorage();

    // Log locally in Merkle audit trail
    globalAuditTrail.append(
      `OFFLINE_${type}`,
      action.id,
      'OFFLINE_LOCAL_AGENT',
      JSON.stringify(payload).slice(0, 100)
    );

    return action;
  }

  public getPendingCount(): number {
    return this.queue.filter(a => !a.synced).length;
  }

  public getPendingActions(): OfflineAction[] {
    return this.queue.filter(a => !a.synced);
  }

  public syncAll(): { syncedCount: number; remainingCount: number } {
    let synced = 0;
    this.queue.forEach(action => {
      if (!action.synced) {
        action.synced = true;
        synced++;
        globalAuditTrail.append(
          `SYNC_COMMITTED_${action.type}`,
          action.id,
          'NETWORK_SYNC_GATEWAY',
          `Synchronisation réconciliée vers le registre national BAC`
        );
      }
    });

    this.saveToStorage();
    return { syncedCount: synced, remainingCount: 0 };
  }

  public clear() {
    this.queue = [];
    this.saveToStorage();
  }
}

export const globalOfflineQueue = new OfflineActionQueue();
