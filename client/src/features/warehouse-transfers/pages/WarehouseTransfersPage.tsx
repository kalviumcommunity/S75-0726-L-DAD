import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Table from '../../../components/common/Table';
import TableSkeleton from '../../../components/common/TableSkeleton';
import SearchInput from '../../../components/common/SearchInput';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import { useAuth } from '../../../context/auth/AuthContext';
import { warehouseTransfersApi, type WarehouseTransfer } from '../../../services/api/warehouse-transfers.service';
import { USER_ROLES } from '../../../utils/permissions';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const WarehouseTransfersPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [transfers, setTransfers] = useState<WarehouseTransfer[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; totalItems: number; totalPages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [searchShipment, setSearchShipment] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [page, setPage] = useState(1);

  // Form State
  const [formShipmentId, setFormShipmentId] = useState('');
  const [formFromWarehouse, setFormFromWarehouse] = useState('');
  const [formToWarehouse, setFormToWarehouse] = useState('');
  const [formRemarks, setFormRemarks] = useState('');
  const [formTimestamp, setFormTimestamp] = useState('');

  const canManage = user?.role === USER_ROLES.MANAGER || user?.role === USER_ROLES.COORDINATOR;
  const isManager = user?.role === USER_ROLES.MANAGER;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchShipment.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchShipment]);

  const fetchTransfers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await warehouseTransfersApi.getTransfers({
        page,
        limit: 10,
        shipmentId: debouncedSearch || undefined,
        includeArchived: isManager || user?.role === USER_ROLES.ANALYST ? includeArchived : false,
      });
      setTransfers(res.data);
      setMeta(res.meta);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch warehouse transfers.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, includeArchived, page, isManager, user?.role]);

  useEffect(() => {
    fetchTransfers();
  }, [fetchTransfers]);

  const handleCreateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formShipmentId.trim() || !formFromWarehouse.trim() || !formToWarehouse.trim()) {
      setFeedback({ type: 'error', message: 'Shipment ID, source, and destination warehouses are required.' });
      return;
    }
    if (formFromWarehouse.trim().toLowerCase() === formToWarehouse.trim().toLowerCase()) {
      setFeedback({ type: 'error', message: 'Destination warehouse must differ from source warehouse.' });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);
      await warehouseTransfersApi.createTransfer({
        shipmentId: formShipmentId.trim(),
        fromWarehouse: formFromWarehouse.trim(),
        toWarehouse: formToWarehouse.trim(),
        remarks: formRemarks.trim() || undefined,
        transferTimestamp: formTimestamp ? new Date(formTimestamp).toISOString() : undefined,
      });

      setFeedback({ type: 'success', message: 'Warehouse transfer logged successfully!' });
      // Reset form
      setFormShipmentId('');
      setFormFromWarehouse('');
      setFormToWarehouse('');
      setFormRemarks('');
      setFormTimestamp('');
      setPage(1);
      fetchTransfers();
    } catch (err: any) {
      const details = err?.response?.data?.details;
      const errorMsg = Array.isArray(details) ? details.join(' ') : err?.response?.data?.message || 'Failed to log transfer.';
      setFeedback({ type: 'error', message: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchiveTransfer = async (id: string, isCurrentlyArchived: boolean) => {
    try {
      setFeedback(null);
      if (isCurrentlyArchived) {
        await warehouseTransfersApi.restoreTransfer(id);
        setFeedback({ type: 'success', message: 'Warehouse transfer restored successfully.' });
      } else {
        await warehouseTransfersApi.archiveTransfer(id);
        setFeedback({ type: 'success', message: 'Warehouse transfer archived successfully.' });
      }
      fetchTransfers();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Failed to toggle archive status.' });
    }
  };

  const clearFilters = () => {
    setSearchShipment('');
    setIncludeArchived(false);
    setPage(1);
  };

  if (loading && transfers.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Warehouse Transfers" subtitle="Track cross-dock and stock movement activities." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-200" />
            <TableSkeleton rows={6} columns={6} />
          </div>
          <div className="h-96 w-full animate-pulse rounded-[28px] bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Warehouse Transfers" subtitle="Track cross-dock and stock movement activities." />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Main List Table */}
        <div className="xl:col-span-2 space-y-6">
          {/* Filters Card */}
          <Card className="p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Filter Transfers</h3>
              {(searchShipment || includeArchived) && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear all filters
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
              <SearchInput
                value={searchShipment}
                onChange={(val) => {
                  setSearchShipment(val);
                  setPage(1);
                }}
                placeholder="Search shipment ID..."
              />
              {(isManager || user?.role === USER_ROLES.ANALYST) && (
                <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-350 select-none">
                  <input
                    type="checkbox"
                    checked={includeArchived}
                    onChange={(e) => {
                      setIncludeArchived(e.target.checked);
                      setPage(1);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Show Archived Transfers
                </label>
              )}
            </div>
          </Card>

          {/* List Card */}
          <Card title="Transfer Records" subtitle="Overview of cargo transfer logs.">
            {error && (
              <div className="mb-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-4 text-sm text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            {transfers.length === 0 ? (
              <EmptyState
                title="No transfers found"
                description="Adjust your search criteria or filter options to discover other logs."
                action={
                  <Button variant="primary" size="md" onClick={clearFilters}>
                    Reset filters
                  </Button>
                }
              />
            ) : (
              <>
                <Table
                  columns={[
                    {
                      key: 'shipment',
                      header: 'Shipment',
                      render: (row: WarehouseTransfer) => (
                        <span className="font-bold text-blue-600 dark:text-blue-400">
                          {row.shipment?.shipmentId || 'N/A'}
                        </span>
                      ),
                    },
                    {
                      key: 'fromWarehouse',
                      header: 'Source',
                      render: (row: WarehouseTransfer) => (
                        <span className="text-slate-800 dark:text-slate-200 text-sm font-semibold">{row.fromWarehouse}</span>
                      ),
                    },
                    {
                      key: 'toWarehouse',
                      header: 'Destination',
                      render: (row: WarehouseTransfer) => (
                        <span className="text-slate-800 dark:text-slate-200 text-sm font-semibold">{row.toWarehouse}</span>
                      ),
                    },
                    {
                      key: 'transferTimestamp',
                      header: 'Timestamp',
                      render: (row: WarehouseTransfer) => new Date(row.transferTimestamp).toLocaleString(),
                    },
                    {
                      key: 'remarks',
                      header: 'Remarks',
                      render: (row: WarehouseTransfer) => (
                        <span className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2" title={row.remarks}>
                          {row.remarks || '—'}
                        </span>
                      ),
                    },
                    {
                      key: 'createdBy',
                      header: 'Logged By',
                      render: (row: WarehouseTransfer) => (
                        <span className="text-xs text-slate-500">
                          {typeof row.createdBy === 'object' ? row.createdBy?.fullName : row.createdBy}
                        </span>
                      ),
                    },
                    ...(isManager
                      ? [
                          {
                            key: 'actions',
                            header: 'Action',
                            render: (row: WarehouseTransfer) => (
                              <Button
                                variant="ghost"
                                size="sm"
                                className={`text-xs font-semibold ${row.isArchived ? 'text-emerald-600 hover:text-emerald-700' : 'text-amber-600 hover:text-amber-700'}`}
                                onClick={() => handleArchiveTransfer(row.id, row.isArchived)}
                              >
                                {row.isArchived ? 'Restore' : 'Archive'}
                              </Button>
                            ),
                          },
                        ]
                      : []),
                  ]}
                  data={transfers}
                  keyExtractor={(row) => row.id}
                />

                {/* Pagination */}
                {meta && meta.totalPages > 1 && (
                  <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                      Page {page} of {meta.totalPages} • {meta.totalItems} total logs
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={page >= meta.totalPages}
                        onClick={() => setPage(page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
        </div>

        {/* Create Transfer Form Card */}
        <div>
          {canManage ? (
            <Card title="Log Warehouse Transfer" subtitle="Record cross-dock transfer events.">
              {feedback && (
                <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm animate-dropdown ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50'
                    : 'border-red-200 bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/50'
                }`}>
                  {feedback.message}
                </div>
              )}

              <form onSubmit={handleCreateTransfer} className="space-y-4">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Shipment ID *
                  <input
                    type="text"
                    required
                    placeholder="e.g. SH-1002"
                    value={formShipmentId}
                    onChange={(e) => setFormShipmentId(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Source Warehouse *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chicago Hub"
                    value={formFromWarehouse}
                    onChange={(e) => setFormFromWarehouse(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Destination Warehouse *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dallas Crossing"
                    value={formToWarehouse}
                    onChange={(e) => setFormToWarehouse(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Transfer Timestamp (Optional)
                  <input
                    type="datetime-local"
                    value={formTimestamp}
                    onChange={(e) => setFormTimestamp(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Remarks (Optional)
                  <textarea
                    rows={3}
                    placeholder="Provide routing reason or carrier change details..."
                    value={formRemarks}
                    onChange={(e) => setFormRemarks(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 resize-none"
                  />
                </label>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full py-3.5 mt-2 rounded-2xl"
                  loading={submitting}
                >
                  Log Warehouse Transfer
                </Button>
              </form>
            </Card>
          ) : (
            <div className="rounded-[28px] border border-blue-200 bg-blue-50/50 p-6 text-sm text-blue-800 leading-relaxed dark:bg-blue-950/20 dark:border-blue-900/50 dark:text-blue-400">
              <p className="font-bold">Read-Only Mode</p>
              <p className="mt-1">
                Your account is in read-only mode for transfer records. Recording warehouse transfers requires a Manager or Coordinator account.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WarehouseTransfersPage;
