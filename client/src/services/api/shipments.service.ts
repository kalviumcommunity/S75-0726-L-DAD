
import httpClient from '../http/httpClient';

export interface Shipment {
  id: string;
  shipmentId: string;
  origin: string;
  destination: string;
  currentStatus: 'Dispatched' | 'In Transit' | 'At Warehouse' | 'Delayed' | 'Delivered';
  dispatchDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  currentLocation: string;
  assignedWarehouse?: string | null;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  isArchived?: boolean;
  archivedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
}

export interface PaginatedShipments {
  data: Shipment[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface TimelineItem {
  type: string;
  event: string;
  timestamp: string;
  details?: Record<string, any>;
}

export interface BulkShipmentResult {
  processedCount: number;
  shipmentIds: string[];
  currentStatus?: Shipment['currentStatus'];
  actualDeliveryDate?: string | null;
  assignedWarehouse?: string;
  archivedTransfers?: number;
  archivedDelays?: number;
}

export const shipmentsApi = {
  createShipment: async (data: Partial<Shipment>) => {
    const response = await httpClient.post<{ success: boolean; data: Shipment }>('/shipments', data);
    return response.data.data;
  },

  getShipments: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    fromDate?: string;
    toDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.fromDate) searchParams.append('fromDate', params.fromDate);
    if (params?.toDate) searchParams.append('toDate', params.toDate);
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder);
    
    const response = await httpClient.get<{ success: boolean; data: Shipment[]; meta: PaginatedShipments['meta'] }>(
      `/shipments${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return { data: response.data.data, meta: response.data.meta };
  },

  getShipment: async (shipmentId: string) => {
    const response = await httpClient.get<{ success: boolean; data: Shipment }>(`/shipments/${shipmentId}`);
    return response.data.data;
  },

  updateShipment: async (shipmentId: string, data: Partial<Shipment>) => {
    const response = await httpClient.patch<{ success: boolean; data: Shipment }>(`/shipments/${shipmentId}`, data);
    return response.data.data;
  },

  deleteShipment: async (shipmentId: string) => {
    await httpClient.delete(`/shipments/${shipmentId}`);
  },

  bulkUpdateStatus: async (shipmentIds: string[], currentStatus: Shipment['currentStatus'], actualDeliveryDate?: string) => {
    const response = await httpClient.patch<{ success: boolean; data: BulkShipmentResult }>('/shipments/bulk/status', {
      shipmentIds,
      currentStatus,
      actualDeliveryDate,
    });
    return response.data.data;
  },

  bulkArchiveShipments: async (shipmentIds: string[]) => {
    const response = await httpClient.post<{ success: boolean; data: BulkShipmentResult }>('/shipments/bulk/archive', {
      shipmentIds,
    });
    return response.data.data;
  },

  bulkDeleteShipments: async (shipmentIds: string[]) => {
    const response = await httpClient.delete<{ success: boolean; data: BulkShipmentResult }>('/shipments/bulk', {
      data: { shipmentIds },
    });
    return response.data.data;
  },

  bulkAssignWarehouse: async (shipmentIds: string[], assignedWarehouse: string) => {
    const response = await httpClient.patch<{ success: boolean; data: BulkShipmentResult }>('/shipments/bulk/warehouse', {
      shipmentIds,
      assignedWarehouse,
    });
    return response.data.data;
  },

  getShipmentTimeline: async (shipmentId: string) => {
    const response = await httpClient.get<{ success: boolean; data: TimelineItem[] }>(`/shipments/${shipmentId}/timeline`);
    return response.data.data;
  },
};
