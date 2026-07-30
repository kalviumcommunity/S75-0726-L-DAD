import httpClient from '../http/httpClient';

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
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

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
};
