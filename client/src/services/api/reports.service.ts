import httpClient from '../http/httpClient';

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
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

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
};
