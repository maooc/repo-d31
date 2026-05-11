export interface Order {
  id: number;
  orderNo: string;
  customer: string;
  amount: number;
  status: OrderStatus;
  createdAt: string;
  responsible: string;
}

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface SortConfig {
  key: keyof Order | null;
  direction: 'asc' | 'desc' | null;
}

export interface FilterConfig {
  status: OrderStatus | null;
  searchKeyword: string;
}

export interface TableState {
  sortConfig: SortConfig;
  filterConfig: FilterConfig;
  scrollTop: number;
  scrollLeft: number;
  selectedRow: Order | null;
}
