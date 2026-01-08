import { TableName, TableRow, RequestLog } from '../types';
import { MOCK_DATABASE } from '../constants';

// Simulated latency helper
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockSupabaseService {
  private db: Record<TableName, any[]>;
  private logs: RequestLog[] = [];
  private listeners: ((logs: RequestLog[]) => void)[] = [];

  constructor() {
    // Deep copy to ensure we don't mutate constants directly if we reset
    this.db = JSON.parse(JSON.stringify(MOCK_DATABASE));
  }

  private logRequest(method: RequestLog['method'], endpoint: string, status: number, duration: number, details?: string) {
    const log: RequestLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      method,
      endpoint,
      status,
      duration,
      details
    };
    this.logs.push(log);
    // Keep only last 500 logs to allow for denser graphs
    if (this.logs.length > 500) {
      this.logs = this.logs.slice(-500);
    }
    this.notifyListeners();
  }

  public subscribeToLogs(callback: (logs: RequestLog[]) => void) {
    this.listeners.push(callback);
    callback(this.logs);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(cb => cb([...this.logs]));
  }

  // --- CRUD Operations ---

  async select<T = TableRow>(table: TableName): Promise<{ data: T[] | null; error: string | null }> {
    const start = performance.now();
    await delay(Math.random() * 150 + 20); // Faster checks

    try {
      const data = this.db[table] as unknown as T[];
      this.logRequest('GET', `/rest/v1/${table}`, 200, performance.now() - start, `Fetched ${data.length} rows`);
      return { data, error: null };
    } catch (e) {
      this.logRequest('GET', `/rest/v1/${table}`, 500, performance.now() - start, 'Internal Server Error');
      return { data: null, error: 'Failed to fetch data' };
    }
  }

  async insert<T extends { id: string }>(table: TableName, item: Omit<T, 'id'>): Promise<{ data: T | null; error: string | null }> {
    const start = performance.now();
    await delay(Math.random() * 300 + 100);

    try {
      const newItem = { ...item, id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString() } as unknown as T;
      this.db[table].push(newItem);
      this.logRequest('POST', `/rest/v1/${table}`, 201, performance.now() - start, `Inserted ID: ${newItem.id}`);
      return { data: newItem, error: null };
    } catch (e) {
      this.logRequest('POST', `/rest/v1/${table}`, 400, performance.now() - start, 'Bad Request');
      return { data: null, error: 'Failed to insert data' };
    }
  }

  async update<T extends { id: string }>(table: TableName, id: string, updates: Partial<T>): Promise<{ data: T | null; error: string | null }> {
    const start = performance.now();
    await delay(Math.random() * 300 + 100);

    try {
      const index = this.db[table].findIndex(row => row.id === id);
      if (index === -1) throw new Error("Not Found");

      const updatedItem = { ...this.db[table][index], ...updates };
      this.db[table][index] = updatedItem;
      
      this.logRequest('PATCH', `/rest/v1/${table}?id=eq.${id}`, 200, performance.now() - start, `Updated ID: ${id}`);
      return { data: updatedItem, error: null };
    } catch (e) {
      this.logRequest('PATCH', `/rest/v1/${table}?id=eq.${id}`, 404, performance.now() - start, 'Row not found');
      return { data: null, error: 'Row not found' };
    }
  }

  async delete(table: TableName, id: string): Promise<{ error: string | null }> {
    const start = performance.now();
    await delay(Math.random() * 200 + 50);

    try {
      const initialLength = this.db[table].length;
      this.db[table] = this.db[table].filter(row => row.id !== id);
      
      if (this.db[table].length === initialLength) {
         this.logRequest('DELETE', `/rest/v1/${table}?id=eq.${id}`, 404, performance.now() - start, 'Row not found');
         return { error: 'Row not found' };
      }

      this.logRequest('DELETE', `/rest/v1/${table}?id=eq.${id}`, 204, performance.now() - start, `Deleted ID: ${id}`);
      return { error: null };
    } catch (e) {
      this.logRequest('DELETE', `/rest/v1/${table}`, 500, performance.now() - start, 'Delete failed');
      return { error: 'Delete failed' };
    }
  }

  async generateTraffic() {
    // Generate slightly more intense background noise
    // Burst mode: sometimes generate multiple requests
    const burst = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < burst; i++) {
        const tables = Object.values(TableName);
        const table = tables[Math.floor(Math.random() * tables.length)];
        const start = performance.now();
        // Varied latency
        const latency = Math.random() * 150 + 20; 
        
        // Occasional error
        const isError = Math.random() > 0.95;
        const status = isError ? (Math.random() > 0.5 ? 400 : 500) : 200;
        
        await delay(10); // small delay between burst items
        this.logRequest('GET', `/rest/v1/${table}`, status, latency, 'Background Activity');
    }
  }
}

export const mockSupabase = new MockSupabaseService();