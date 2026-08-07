import httpClient from '../http/httpClient';

export interface DelayReport {
  id: string;
  shipment: {
    id: string;
    shipmentId: string;
  } | null;
  delayReason: string;
  delayCategory: 'Weather' | 'Vehicle Issue' | 'Warehouse Delay' | 'Customs' | 'Traffic' | 'Other';
  delayTimestamp: string;
  reportedBy: {
    id: string;
    fullName: string;
  } | string | null;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
  archivedAt?: string | null;
  archivedBy?: {
    id: string;
    fullName: string;
  } | string | null;
}

export interface PaginatedDelayReports {
  data: DelayReport[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export const delayReportsApi = {
  getDelayReports: async (params?: {
    page?: number;
    limit?: number;
    shipmentId?: string;
    delayCategory?: string;
    archivedOnly?: boolean;
    includeArchived?: boolean;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.shipmentId) searchParams.append('shipmentId', params.shipmentId);
    if (params?.delayCategory) searchParams.append('delayCategory', params.delayCategory);
    if (params?.archivedOnly) searchParams.append('archivedOnly', 'true');
    if (params?.includeArchived) searchParams.append('includeArchived', 'true');

    const response = await httpClient.get<{ success: boolean; data: DelayReport[]; meta: PaginatedDelayReports['meta'] }>(
      `/delays${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return { data: response.data.data, meta: response.data.meta };
  },

  createDelayReport: async (data: {
    shipmentId: string;
    delayReason: string;
    delayCategory: string;
    delayTimestamp?: string;
    remarks?: string;
  }) => {
    const response = await httpClient.post<{ success: boolean; data: DelayReport }>('/delays', data);
    return response.data.data;
  },

  archiveDelayReport: async (id: string) => {
    const response = await httpClient.post<{ success: boolean; data: DelayReport }>(`/delays/${id}/archive`);
    return response.data.data;
  },

  restoreDelayReport: async (id: string) => {
    const response = await httpClient.post<{ success: boolean; data: DelayReport }>(`/delays/${id}/restore`);
    return response.data.data;
  },
};
