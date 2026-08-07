import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import StatusFilter from '../../../components/common/StatusFilter';
import DateFilter from '../../../components/common/DateFilter';
import WarehouseFilter from '../../../components/common/WarehouseFilter';
import Table from '../../../components/common/Table';
import TableSkeleton from '../../../components/common/TableSkeleton';
import EmptyState from '../../../components/common/EmptyState';
import {
  reportsApi,
  type DelayReportRow,
  type ReportFilters,
  type ReportMeta,
  type ReportType,
  type ShipmentReportRow,
  type TransferReportRow,
} from '../../../services/api/reports.service';

const REPORT_TABS: { id: ReportType; label: string }[] = [
  { id: 'shipments', label: 'Shipments' },
  { id: 'transfers', label: 'Warehouse Transfers' },
  { id: 'delays', label: 'Delay Reports' },
];

const formatDate = (value: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState<ReportType>('shipments');
  const [status, setStatus] = useState('');
  const [warehouse, setWarehouse] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [previewLoading, setPreviewLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [shipmentRows, setShipmentRows] = useState<ShipmentReportRow[]>([]);
  const [transferRows, setTransferRows] = useState<TransferReportRow[]>([]);
  const [delayRows, setDelayRows] = useState<DelayReportRow[]>([]);
  const [meta, setMeta] = useState<ReportMeta | null>(null);

  const statusOptions = useMemo(() => [
    { label: 'All Statuses', value: '' },
    { label: 'Dispatched', value: 'Dispatched' },
    { label: 'In Transit', value: 'In Transit' },
    { label: 'At Warehouse', value: 'At Warehouse' },
    { label: 'Delayed', value: 'Delayed' },
    { label: 'Delivered', value: 'Delivered' },
  ], []);

  const filters = useMemo<ReportFilters>(() => ({
    status: status || undefined,
    warehouse: warehouse.trim() || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit: 10,
  }), [status, warehouse, startDate, endDate, page]);

  const getErrorMessage = useCallback((err: any, fallback: string) => {
    const details = err?.response?.data?.details;
    if (Array.isArray(details) && details.length > 0) {
      return details.join(' ');
    }
    return err?.response?.data?.message || fallback;
  }, []);

  useEffect(() => {
    let active = true;

    const fetchPreview = async () => {
      setPreviewLoading(true);
      setError(null);

      try {
        if (activeTab === 'shipments') {
          const response = await reportsApi.getShipmentsPreview(filters);
          if (!active) return;
          setShipmentRows(response.data);
          setMeta(response.meta);
        } else if (activeTab === 'transfers') {
          const response = await reportsApi.getTransfersPreview(filters);
          if (!active) return;
          setTransferRows(response.data);
          setMeta(response.meta);
        } else {
          const response = await reportsApi.getDelayReportsPreview(filters);
          if (!active) return;
          setDelayRows(response.data);
          setMeta(response.meta);
        }
      } catch (err: any) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load report preview'));
        }
      } finally {
        if (active) {
          setPreviewLoading(false);
        }
      }
    };

    fetchPreview();

    return () => {
      active = false;
    };
  }, [activeTab, filters, getErrorMessage]);

  const handleExport = async () => {
    const exportFilters: ReportFilters = {
      status: status || undefined,
      warehouse: warehouse.trim() || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };

    try {
      setExportLoading(true);
      setError(null);

      if (activeTab === 'shipments') {
        await reportsApi.exportShipments(exportFilters);
      } else if (activeTab === 'transfers') {
        await reportsApi.exportTransfers(exportFilters);
      } else {
        await reportsApi.exportDelayReports(exportFilters);
      }
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to export report'));
    } finally {
      setExportLoading(false);
    }
  };

  const clearFilters = () => {
    setStatus('');
    setWarehouse('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleTabChange = (tab: ReportType) => {
    setActiveTab(tab);
    setPage(1);
  };

  const activeTabLabel = REPORT_TABS.find((tab) => tab.id === activeTab)?.label ?? 'Report';

  const shipmentColumns = useMemo(() => [
    { key: 'shipmentId', header: 'Shipment ID', render: (row: ShipmentReportRow) => row.shipmentId },
    { key: 'origin', header: 'Origin', render: (row: ShipmentReportRow) => row.origin },
    { key: 'destination', header: 'Destination', render: (row: ShipmentReportRow) => row.destination },
    { key: 'currentStatus', header: 'Status', render: (row: ShipmentReportRow) => row.currentStatus },
    { key: 'assignedWarehouse', header: 'Warehouse', render: (row: ShipmentReportRow) => row.assignedWarehouse || row.currentLocation || '—' },
    { key: 'dispatchDate', header: 'Dispatch Date', render: (row: ShipmentReportRow) => formatDate(row.dispatchDate) },
  ], []);

  const transferColumns = useMemo(() => [
    { key: 'shipmentId', header: 'Shipment ID', render: (row: TransferReportRow) => row.shipmentId },
    { key: 'fromWarehouse', header: 'From', render: (row: TransferReportRow) => row.fromWarehouse },
    { key: 'toWarehouse', header: 'To', render: (row: TransferReportRow) => row.toWarehouse },
    { key: 'shipmentStatus', header: 'Status', render: (row: TransferReportRow) => row.shipmentStatus },
    { key: 'transferTimestamp', header: 'Transfer Date', render: (row: TransferReportRow) => formatDate(row.transferTimestamp) },
    { key: 'remarks', header: 'Remarks', render: (row: TransferReportRow) => row.remarks || '—' },
  ], []);

  const delayColumns = useMemo(() => [
    { key: 'shipmentId', header: 'Shipment ID', render: (row: DelayReportRow) => row.shipmentId },
    { key: 'delayCategory', header: 'Category', render: (row: DelayReportRow) => row.delayCategory },
    { key: 'delayReason', header: 'Reason', render: (row: DelayReportRow) => row.delayReason },
    { key: 'shipmentStatus', header: 'Status', render: (row: DelayReportRow) => row.shipmentStatus },
    { key: 'shipmentWarehouse', header: 'Warehouse', render: (row: DelayReportRow) => row.shipmentWarehouse || '—' },
    { key: 'delayTimestamp', header: 'Delay Date', render: (row: DelayReportRow) => formatDate(row.delayTimestamp) },
  ], []);

  const previewSubtitle = meta
    ? `Showing ${meta.totalItems === 0 ? 0 : ((meta.page - 1) * meta.limit) + 1}–${Math.min(meta.page * meta.limit, meta.totalItems)} of ${meta.totalItems} records`
    : 'Loading preview...';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Preview filtered operational data and export reports as CSV."
      />

      {error && (
        <div className="rounded-[28px] border border-red-200 bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold text-red-700">Error</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      )}

      <Card className="p-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Filters</h3>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatusFilter
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={statusOptions}
          />
          <DateFilter
            fromDate={startDate}
            toDate={endDate}
            onFromDateChange={(value) => { setStartDate(value); setPage(1); }}
            onToDateChange={(value) => { setEndDate(value); setPage(1); }}
          />
          <WarehouseFilter
            value={warehouse}
            onChange={(value) => { setWarehouse(value); setPage(1); }}
          />
        </div>
      </Card>

      <Card className="p-4 sm:p-6">
        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      <Card
        title={`${activeTabLabel} Preview`}
        subtitle={previewSubtitle}
      >
        {previewLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : activeTab === 'shipments' ? (
          <Table
            data={shipmentRows}
            keyExtractor={(row) => row.id}
            columns={shipmentColumns}
            emptyState={(
              <EmptyState
                title="No shipments found"
                description="Adjust your filters to see matching shipment records."
              />
            )}
          />
        ) : activeTab === 'transfers' ? (
          <Table
            data={transferRows}
            keyExtractor={(row) => row.id}
            columns={transferColumns}
            emptyState={(
              <EmptyState
                title="No warehouse transfers found"
                description="Adjust your filters to see matching transfer records."
              />
            )}
          />
        ) : (
          <Table
            data={delayRows}
            keyExtractor={(row) => row.id}
            columns={delayColumns}
            emptyState={(
              <EmptyState
                title="No delay reports found"
                description="Adjust your filters to see matching delay records."
              />
            )}
          />
        )}

        {meta && meta.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <Button variant="secondary" size="sm" disabled={page === meta.totalPages} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Export the full filtered {activeTabLabel.toLowerCase()} dataset as CSV.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={handleExport}
            loading={exportLoading}
          >
            Export {activeTabLabel} CSV
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;
