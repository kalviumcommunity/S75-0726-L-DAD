import httpClient from '../http/httpClient';

export interface WarehouseStats {
  warehouse: string;
  incomingCount: number;
  outgoingCount: number;
  delayedCount: number;
  atWarehouseCount: number;
  totalThroughput: number;
}

export interface WarehouseTotals {
  totalIncoming: number;
  totalOutgoing: number;
  totalDelayed: number;
  totalAtWarehouse: number;
  totalThroughput: number;
}

export interface WarehouseAnalyticsData {
  warehouseStats: WarehouseStats[];
  totals: WarehouseTotals;
  dateRange: {
    fromDate: string | null;
    toDate: string | null;
  };
}

export interface WarehouseDetails {
  warehouse: string;
  summary: {
    incomingCount: number;
    outgoingCount: number;
    atWarehouseCount: number;
    delayedCount: number;
<<<<<<< HEAD
=======
    transferCount?: number;
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    totalShipments: number;
  };
  shipments: {
    incoming: any[];
    outgoing: any[];
    currentlyAtWarehouse: any[];
    delayed: any[];
  };
<<<<<<< HEAD
=======
  transfers?: any[];
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
}

export const warehouseAnalyticsApi = {
  getAnalytics: async (params: { fromDate?: string; toDate?: string } = {}) => {
    const response = await httpClient.get<{ success: boolean; data: WarehouseAnalyticsData }>('/warehouse-analytics', { params });
    return response.data.data;
  },

  getWarehouseDetails: async (warehouse: string, params: { fromDate?: string; toDate?: string } = {}) => {
    const response = await httpClient.get<{ success: boolean; data: WarehouseDetails }>(`/warehouse-analytics/${encodeURIComponent(warehouse)}`, { params });
    return response.data.data;
  },
};
