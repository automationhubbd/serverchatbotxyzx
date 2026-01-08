
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RequestLog } from '../types';
import { SUPABASE_URL, SUPABASE_KEY } from '../constants';

// Service to interact with Supabase with automated request logging
class SupabaseService {
  private client: SupabaseClient;
  private logs: RequestLog[] = [];
  private listeners: ((logs: RequestLog[]) => void)[] = [];
  private projectRef: string;

  constructor() {
    this.client = createClient(SUPABASE_URL, SUPABASE_KEY);
    try {
        const url = new URL(SUPABASE_URL);
        this.projectRef = url.hostname.split('.')[0];
    } catch(e) {
        this.projectRef = 'vps';
    }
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
    if (this.logs.length > 100) this.logs.shift();
    this.notifyListeners();
  }

  public subscribeToLogs(callback: (logs: RequestLog[]) => void) {
    this.listeners.push(callback);
    callback([...this.logs]);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  private notifyListeners() {
    const currentLogs = [...this.logs];
    this.listeners.forEach(cb => cb(currentLogs));
  }

  // Wrapper for Supabase calls to track performance and results in the dashboard telemetry
  // Fix: Relaxed type signature to support PostgrestBuilder return types correctly
  private async trackedCall<T>(
    method: RequestLog['method'], 
    endpoint: string, 
    call: () => any
  ) {
    const start = performance.now();
    try {
      const result = await call();
      const duration = performance.now() - start;
      this.logRequest(method, endpoint, result.status || (result.error ? 400 : 200), duration);
      return result;
    } catch (e: any) {
      const duration = performance.now() - start;
      this.logRequest(method, endpoint, 500, duration, e.message);
      throw e;
    }
  }

  // --- ADMIN & PAYMENT ---

  async adminLogin(key: string, pas: string): Promise<boolean> {
      const result = await this.trackedCall('GET', '/rest/v1/app_users', () => 
          this.client.from('app_users').select('*').eq('key', key).eq('pas', pas).single()
      );
      return !!result.data && !result.error;
  }

  async submitPaymentRequest(email: string, amount: number, method: string, trxId: string, senderNumber: string, discountInfo?: string, referralCode?: string): Promise<{error: string | null}> {
      let finalMethod = discountInfo ? `${method} | ${discountInfo}` : method;
      if (referralCode) finalMethod += ` [CODE:${referralCode}]`;
      
      const result = await this.trackedCall('POST', '/rest/v1/payment_transactions', () => 
          this.client.from('payment_transactions').insert({
              user_email: email,
              amount: amount,
              method: finalMethod,
              trx_id: trxId,
              sender_number: senderNumber,
              status: 'pending'
          })
      );
      return { error: result.error?.message || null };
  }

  async getPaymentRequests(status: 'pending' | 'approved' | 'rejected' = 'pending'): Promise<{data: any[] | null, error: string | null}> {
      const result = await this.trackedCall('GET', `/rest/v1/payment_transactions?status=${status}`, () => 
          this.client.from('payment_transactions').select('*').eq('status', status).order('created_at', { ascending: false })
      );
      return { data: result.data as any[] | null, error: result.error?.message || null };
  }

  async verifyPayment(id: string, status: 'approved' | 'rejected'): Promise<{error: string | null}> {
      const result = await this.trackedCall('PATCH', '/rest/v1/payment_transactions', () => 
          this.client.from('payment_transactions').update({ status }).eq('id', id)
      );
      return { error: result.error?.message || null };
  }

  async logSpending(email: string, amount: number, description: string): Promise<{error: string | null}> {
      const result = await this.trackedCall('POST', '/rest/v1/spending_logs', () => 
          this.client.from('spending_logs').insert({
              user_email: email,
              amount: amount,
              description: description
          })
      );
      return { error: result.error?.message || null };
  }

  async getUserBalance(email: string): Promise<number> {
      const payments = await this.trackedCall('GET', '/rest/v1/payment_transactions_sum', () => 
          this.client.from('payment_transactions').select('amount').eq('user_email', email).eq('status', 'approved')
      );
      // Fix: Cast result.data to any[] to resolve property 'reduce' does not exist on type 'unknown'
      const totalCredit = (payments.data as any[])?.reduce((sum, row) => sum + Number(row.amount), 0) || 0;

      const spending = await this.trackedCall('GET', '/rest/v1/spending_logs_sum', () => 
          this.client.from('spending_logs').select('amount').eq('user_email', email)
      );
      // Fix: Cast result.data to any[]
      const totalDebit = (spending.data as any[])?.reduce((sum, row) => sum + Number(row.amount), 0) || 0;

      return totalCredit - totalDebit;
  }

  async getUserTransactions(email: string): Promise<any[]> {
      const result = await this.trackedCall('GET', '/rest/v1/payment_transactions_limit', () => 
          this.client.from('payment_transactions').select('*').eq('user_email', email).order('created_at', { ascending: false }).limit(10)
      );
      // Fix: Cast unknown to any[]
      return (result.data as any[]) || [];
  }

  // --- REFERRAL SYSTEM ---
  async redeemReferralCode(code: string, userEmail: string): Promise<{ success: boolean; type?: 'balance' | 'discount' | 'promo'; amount?: number; error?: string }> {
      try {
          const res = await this.trackedCall('GET', '/rest/v1/referral_codes', () => 
              this.client.from('referral_codes').select('*').eq('code', code).eq('status', 'active').single()
          );
          if (res.error || !res.data) return { success: false, error: 'Invalid or expired code' };
          // Fix: Access properties on cast object
          const data = res.data as any;
          return { success: true, type: data.type, amount: data.value };
      } catch (e: any) {
          return { success: false, error: e.message };
      }
  }

  // Fix: Added missing method required by AdminControl
  async getReferralCodes(): Promise<{ data: any[] | null; error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/referral_codes', () => 
          this.client.from('referral_codes').select('*').order('created_at', { ascending: false })
      );
      return { data: result.data as any[] | null, error: result.error?.message || null };
  }

  // Fix: Added missing method required by AdminControl
  async createReferralCode(code: string, type: 'balance' | 'discount' | 'promo', value: number): Promise<{ error: string | null }> {
      const result = await this.trackedCall('POST', '/rest/v1/referral_codes', () => 
          this.client.from('referral_codes').insert({ code, type, value, status: 'active' })
      );
      return { error: result.error?.message || null };
  }

  // Fix: Added missing method required by AdminControl
  async deleteReferralCode(id: number): Promise<{ error: string | null }> {
      const result = await this.trackedCall('DELETE', '/rest/v1/referral_codes', () => 
          this.client.from('referral_codes').delete().eq('id', id)
      );
      return { error: result.error?.message || null };
  }

  // --- WAHA & API MANAGEMENT ---
  async saveWahaConfig(pageId: string, serverUrl: string, sessionName: string): Promise<{ error: string | null }> {
      const config = JSON.stringify({ serverUrl, sessionName });
      const result = await this.trackedCall('POST', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').upsert({ 
              page_id: pageId, name: 'WhatsApp WAHA', data_sheet: config, found_id: pageId, secret_key: pageId
          }, { onConflict: 'page_id' })
      );
      return { error: result.error?.message || null };
  }

  async getAllPageConnections(): Promise<{ data: any[] | null, error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').select('*').order('page_id', { ascending: true })
      );
      // Fix: cast unknown to any[]
      return { data: result.data as any[] | null, error: result.error?.message || null };
  }

  async updatePageApiConfig(pageId: string, apiKey: string, chatModel: string, aiProvider: string, pageAccessToken: string): Promise<{ error: string | null }> {
      const result = await this.trackedCall('PATCH', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').update({ 
              api_key: apiKey, chat_model: chatModel, ai: aiProvider, page_access_token: pageAccessToken 
          }).eq('page_id', pageId)
      );
      return { error: result.error?.message || null };
  }

  async getPageApiConfig(pageId: string): Promise<{ data: any | null, error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').select('api_key, chat_model, ai, page_access_token').eq('page_id', pageId).single()
      );
      return { data: result.data, error: result.error?.message || null };
  }

  async connectPageToDatabase(page: any): Promise<{ secretKey: string | null, error: string | null }> {
       const secretKey = Math.random().toString(36).substring(2, 15);
       const result = await this.trackedCall('POST', '/rest/v1/page_access_token_message', () => 
           this.client.from('page_access_token_message').upsert({
               page_id: page.id, name: page.name, page_access_token: page.access_token,
               found_id: secretKey, secret_key: secretKey, subscription_status: 'active',
               subscription_expiry: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() 
           }, { onConflict: 'page_id' })
       );
       if (result.error) return { secretKey: null, error: result.error.message };
       return { secretKey, error: null };
  }
  
  async getSecretKeyByPageId(pageId: string): Promise<{ foundId: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').select('found_id').eq('page_id', pageId).single()
      );
      // Fix: Cast result.data to any to access found_id
      const data = result.data as any;
      return { foundId: data?.found_id || null };
  }

  // Fix: Added missing method required by DatabaseConnect
  async getConnectionByCredential(foundId: string): Promise<{ data: any | null }> {
      const result = await this.trackedCall('GET', `/rest/v1/page_access_token_message?found_id=${foundId}`, () => 
          this.client.from('page_access_token_message').select('*').eq('found_id', foundId).maybeSingle()
      );
      return { data: result.data };
  }

  async getChatLogs(pageId: string, page: number, pageSize: number): Promise<{ data: any[] | null, count: number, error: string | null }> {
      const from = page * pageSize;
      const to = from + pageSize - 1;
      const result = await this.trackedCall('GET', '/rest/v1/fb_chats', () => 
          this.client.from('fb_chats').select('*', { count: 'exact' }).eq('page_id', pageId).range(from, to).order('created_at', { ascending: false })
      );
      // Fix: Cast result.data to any[]
      return { data: result.data as any[] | null, count: result.count || 0, error: result.error?.message || null };
  }

  async getOrdersByIdColumn(pageId: string): Promise<{ data: any[] | null, error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/order_details', () => 
          this.client.from('order_details').select('*').eq('page_id', pageId).order('timestamp', { ascending: false })
      );
      // Fix: Cast result.data to any[]
      return { data: result.data as any[] | null, error: result.error?.message || null };
  }

  async getMessageConfig(pageId: string): Promise<{ data: any | null, error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/message_database', () => 
          this.client.from('message_database').select('*').eq('page_id', pageId).maybeSingle()
      );
      return { data: result.data, error: result.error?.message || null };
  }

  async upsertMessageDatabase(foundId: string, pageId: string, data: any): Promise<{ error: string | null }> {
      const payload = {
          reply_message: data.reply_message, swipe_reply: data.swipe_reply,
          image_detection: data.image_detection, image_send: data.image_send,
          template: data.template, order_tracking: data.order_tracking,
          Text_Prompt: data.Text_Prompt, Image_Prompt: data.Image_Prompt,
          Template_Prompt_X1: data.Template_Prompt_X1, Template_Prompt_X2: data.Template_Prompt_X2,
          page_id: pageId
      };
      const result = await this.trackedCall('POST', '/rest/v1/message_database', () => 
          this.client.from('message_database').upsert(payload, { onConflict: 'page_id' })
      );
      return { error: result.error?.message || null };
  }

  async getConnectedPagesFromDb(): Promise<{ data: any[] | null, error: string | null }> {
      const result = await this.trackedCall('GET', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').select('*')
      );
      // Fix: Cast result.data to any[]
      return { data: result.data as any[] | null, error: result.error?.message || null };
  }
  
  async getGlobalStats(): Promise<{ permanentUsers: number }> {
      const result = await this.trackedCall('GET', '/rest/v1/page_access_token_message_count', () => 
          this.client.from('page_access_token_message').select('*', { count: 'exact', head: true })
      );
      return { permanentUsers: result.count || 0 };
  }
  
  getEstimatedMonthlyUsers(permanent: number): number {
      return Math.floor(permanent * 4.5);
  }
  
  async getPageStats(pageId: string): Promise<{ totalMessages: number, totalOrders: number }> {
       const msgs = await this.trackedCall('GET', '/rest/v1/fb_chats_count', () => 
           this.client.from('fb_chats').select('*', { count: 'exact', head: true }).eq('page_id', pageId)
       );
       const orders = await this.trackedCall('GET', '/rest/v1/order_details_count', () => 
           this.client.from('order_details').select('*', { count: 'exact', head: true }).eq('page_id', pageId)
       );
       return { totalMessages: msgs.count || 0, totalOrders: orders.count || 0 };
  }
  
  async disconnectPageFromDatabase(pageId: string): Promise<void> {
      await this.trackedCall('DELETE', '/rest/v1/page_access_token_message', () => 
          this.client.from('page_access_token_message').delete().eq('page_id', pageId)
      );
  }

  // Fix: Added missing method required by AdminControl
  async deletePageConnection(pageId: string): Promise<{ error: string | null }> {
       const result = await this.trackedCall('DELETE', '/rest/v1/page_access_token_message', () => 
           this.client.from('page_access_token_message').delete().eq('page_id', pageId)
       );
       return { error: result.error?.message || null };
  }

  async updatePageSubscription(pageId: string, plan: string, expiry: string): Promise<void> {
      await this.trackedCall('PATCH', '/rest/v1/page_access_token_message_sub', () => 
          this.client.from('page_access_token_message').update({ 
              subscription_plan: plan, subscription_status: 'active', subscription_expiry: expiry 
          }).eq('page_id', pageId)
      );
  }
}

export const supabaseService = new SupabaseService();
