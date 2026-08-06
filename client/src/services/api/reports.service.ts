import httpClient from '../http/httpClient';

<<<<<<< HEAD
export interface ReportParams {
  status?: string;
  startDate?: string;
  endDate?: string;
  warehouse?: string;
}

const buildSearchParams = (params?: ReportParams) => {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.append('status', params.status);
  if (params?.startDate) searchParams.append('startDate', params.startDate);
  if (params?.endDate) searchParams.append('endDate', params.endDate);
  if (params?.warehouse) searchParams.append('warehouse', params.warehouse);
  return searchParams;
};

const downloadBlob = (data: any, filename: string) => {
  const url = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
=======
export type ReportType = 'shipments' | 'transfers' | 'delays';

export type ReportFilters = {
  status?: string;
  warehouse?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
};

export type ReportMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type ShipmentReportRow = {
  id: string;
  shipmentId: string;
  origin: string;
  destination: string;
  currentStatus: string;
  assignedWarehouse: string;
  currentLocation: string;
  dispatchDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
};

export type TransferReportRow = {
  id: string;
  shipmentId: string;
  shipmentStatus: string;
  fromWarehouse: string;
  toWarehouse: string;
  shipmentWarehouse: string;
  transferTimestamp: string;
  remarks: string;
  createdAt: string;
};

export type DelayReportRow = {
  id: string;
  shipmentId: string;
  shipmentStatus: string;
  shipmentWarehouse: string;
  delayCategory: string;
  delayReason: string;
  delayTimestamp: string;
  reportedBy: string;
  remarks: string;
  createdAt: string;
};

type PreviewResponse<T> = {
  success: boolean;
  data: T[];
  meta: ReportMeta;
};

const buildParams = (params?: ReportFilters) => {
  const searchParams = new URLSearchParams();

  if (params?.status) searchParams.append('status', params.status);
  if (params?.warehouse) searchParams.append('warehouse', params.warehouse);
  if (params?.startDate) searchParams.append('startDate', params.startDate);
  if (params?.endDate) searchParams.append('endDate', params.endDate);
  if (params?.page) searchParams.append('page', String(params.page));
  if (params?.limit) searchParams.append('limit', String(params.limit));

  return searchParams.toString();
};

const buildPath = (type: ReportType, suffix: 'preview' | 'csv', params?: ReportFilters) => {
  const queryString = buildParams(params);
  return `/reports/${type}/${suffix}${queryString ? `?${queryString}` : ''}`;
};

const getDownloadFileName = (contentDisposition: string | undefined, fallbackName: string) => {
  if (!contentDisposition) {
    return fallbackName;
  }

  const match = contentDisposition.match(/filename="?([^";]+)"?/i);
  return match?.[1] || fallbackName;
};

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.setAttribute('download', fileName);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

<<<<<<< HEAD
export const reportsApi = {
  // Previews
  previewShipments: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/shipments/preview${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return response.data;
  },

  previewDelayReports: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/delays/preview${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return response.data;
  },

  previewWarehouseTransfers: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/warehouse-transfers/preview${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return response.data;
  },

  // Exports
  exportShipments: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/shipments/csv${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
      { responseType: 'blob' }
    );
    downloadBlob(response.data, 'shipments-export.csv');
  },

  exportDelayReports: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/delays/csv${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
      { responseType: 'blob' }
    );
    downloadBlob(response.data, 'delay-reports-export.csv');
  },

  exportWarehouseTransfers: async (params?: ReportParams) => {
    const searchParams = buildSearchParams(params);
    const response = await httpClient.get(
      `/reports/warehouse-transfers/csv${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
      { responseType: 'blob' }
    );
    downloadBlob(response.data, 'warehouse-transfers-export.csv');
  },
=======
async function exportReport(type: ReportType, params?: ReportFilters) {
  const response = await httpClient.get(buildPath(type, 'csv', params), { responseType: 'blob' });
  const fileName = getDownloadFileName(response.headers['content-disposition'], `${type}-report.csv`);
  downloadBlob(new Blob([response.data]), fileName);
}

export const reportsApi = {
  getShipmentsPreview: async (params?: ReportFilters) => {
    const response = await httpClient.get<PreviewResponse<ShipmentReportRow>>(buildPath('shipments', 'preview', params));
    return response.data;
  },

  getTransfersPreview: async (params?: ReportFilters) => {
    const response = await httpClient.get<PreviewResponse<TransferReportRow>>(buildPath('transfers', 'preview', params));
    return response.data;
  },

  getDelayReportsPreview: async (params?: ReportFilters) => {
    const response = await httpClient.get<PreviewResponse<DelayReportRow>>(buildPath('delays', 'preview', params));
    return response.data;
  },

  exportShipments: async (params?: ReportFilters) => exportReport('shipments', params),
  exportTransfers: async (params?: ReportFilters) => exportReport('transfers', params),
  exportDelayReports: async (params?: ReportFilters) => exportReport('delays', params),
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
};
