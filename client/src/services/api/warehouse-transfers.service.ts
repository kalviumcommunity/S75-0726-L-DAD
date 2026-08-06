import httpClient from '../http/httpClient';

export interface WarehouseTransfer {
  id: string;
  shipment: {
    id: string;
    shipmentId: string;
  } | null;
  fromWarehouse: string;
  toWarehouse: string;
  transferTimestamp: string;
  remarks?: string;
  createdBy: {
    id: string;
    fullName: string;
  } | string | null;
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  archivedAt?: string | null;
  archivedBy?: {
    id: string;
    fullName: string;
  } | string | null;
}

export interface PaginatedWarehouseTransfers {
  data: WarehouseTransfer[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const warehouseTransfersApi = {
  getTransfers: async (params?: {
    page?: number;
    limit?: number;
    shipmentId?: string;
    includeArchived?: boolean;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.shipmentId) searchParams.append('shipmentId', params.shipmentId);
    if (params?.includeArchived) searchParams.append('includeArchived', 'true');

    const response = await httpClient.get<{ success: boolean; data: WarehouseTransfer[]; meta: PaginatedWarehouseTransfers['meta'] }>(
      `/transfers${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return { data: response.data.data, meta: response.data.meta };
  },

  createTransfer: async (data: {
    shipmentId: string;
    fromWarehouse: string;
    toWarehouse: string;
    transferTimestamp?: string;
    remarks?: string;
  }) => {
    const response = await httpClient.post<{ success: boolean; data: WarehouseTransfer }>('/transfers', data);
    return response.data.data;
  },

  archiveTransfer: async (id: string) => {
    const response = await httpClient.post<{ success: boolean; data: WarehouseTransfer }>(`/transfers/${id}/archive`);
    return response.data.data;
  },

  restoreTransfer: async (id: string) => {
    const response = await httpClient.post<{ success: boolean; data: WarehouseTransfer }>(`/transfers/${id}/restore`);
    return response.data.data;
  },
};
