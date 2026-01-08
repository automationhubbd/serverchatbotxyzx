import { User, Product, Order, TableName } from './types';

// Your VPS / Coolify Supabase details
export const SUPABASE_URL = 'https://supabase.salesmanchatbot.online/';

// Using your provided Service Role Key for administrative dashboard access
export const SUPABASE_KEY = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc2Nzg3ODQ2MCwiZXhwIjo0OTIzNTUyMDYwLCJyb2xlIjoic2VydmljZV9yb2xlIn0.0IxL-nsl4A7sLdFM_bNP4-qEPBnLidgvPn-JMeR0MJE';

// PAT is not required for standard self-hosted CRUD, but kept for compatibility
export const SUPABASE_PAT = 'self-hosted-placeholder';

export const INITIAL_USERS: User[] = [];
export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_ORDERS: Order[] = [];

export const MOCK_DATABASE: Record<string, any[]> = {
  [TableName.USERS]: INITIAL_USERS,
  [TableName.PRODUCTS]: INITIAL_PRODUCTS,
  [TableName.ORDERS]: INITIAL_ORDERS,
};