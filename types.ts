export enum TableName {
  USERS = 'users',
  PRODUCTS = 'products',
  ORDERS = 'orders'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: 'pending' | 'shipped' | 'delivered';
  created_at: string;
}

export type TableRow = User | Product | Order;

export interface RequestLog {
  id: string;
  timestamp: number;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  endpoint: string;
  status: number;
  duration: number; // ms
  details?: string;
}

export interface ChartDataPoint {
  time: string;
  requests: number;
  latency: number;
  errors: number;
}