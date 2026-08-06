import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Table from '../../../components/common/Table';
import TableSkeleton from '../../../components/common/TableSkeleton';
import SearchInput from '../../../components/common/SearchInput';
import StatusFilter from '../../../components/common/StatusFilter';
import DateFilter from '../../../components/common/DateFilter';
import SortSelect from '../../../components/common/SortSelect';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
<<<<<<< HEAD
import { shipmentsApi, type Shipment } from '../../../services/api/shipments.service';
=======
import { useAuth } from '../../../context/auth/AuthContext';
import { shipmentsApi, type Shipment } from '../../../services/api/shipments.service';
import { ROLE_LABELS, canArchiveShipmentRecords, canManageShipmentRecords } from '../../../utils/permissions';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const statusToneMap: Record<Shipment['currentStatus'], string> = {
  Delivered: 'bg-emerald-50 text-emerald-700',
  Delayed: 'bg-red-50 text-red-700',
  'At Warehouse': 'bg-amber-50 text-amber-700',
  Dispatched: 'bg-sky-50 text-sky-700',
  'In Transit': 'bg-indigo-50 text-indigo-700',
};

const ShipmentsPage = () => {
<<<<<<< HEAD
=======
  const { user } = useAuth();
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; totalItems: number; totalPages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [processingAction, setProcessingAction] = useState<'status' | 'archive' | 'delete' | 'warehouse' | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<Shipment['currentStatus']>('In Transit');
  const [bulkDeliveredAt, setBulkDeliveredAt] = useState('');
  const [bulkWarehouse, setBulkWarehouse] = useState('');
<<<<<<< HEAD
=======
  const canManageShipments = canManageShipmentRecords(user?.role);
  const canArchiveShipments = canArchiveShipmentRecords(user?.role);
  const showBulkActions = canManageShipments || canArchiveShipments;
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

  const statusOptions = useMemo(() => [
    { label: 'All Statuses', value: '' },
    { label: 'Dispatched', value: 'Dispatched' },
    { label: 'In Transit', value: 'In Transit' },
    { label: 'At Warehouse', value: 'At Warehouse' },
    { label: 'Delayed', value: 'Delayed' },
    { label: 'Delivered', value: 'Delivered' },
  ], []);

  const sortOptions = useMemo(() => [
    { label: 'Newest First', value: 'createdAt:desc' },
    { label: 'Oldest First', value: 'createdAt:asc' },
    { label: 'Status A-Z', value: 'currentStatus:asc' },
    { label: 'Status Z-A', value: 'currentStatus:desc' },
    { label: 'Dispatch Date', value: 'dispatchDate:desc' },
    { label: 'ETA', value: 'expectedDeliveryDate:asc' },
  ], []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const getErrorMessage = (err: any, fallback: string) => {
    const details = err?.response?.data?.details;
    if (Array.isArray(details) && details.length > 0) {
      return details.join(' ');
    }
    return err?.response?.data?.message || fallback;
  };

  const fetchShipments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await shipmentsApi.getShipments({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: status || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        sortBy,
        sortOrder,
      });
      setShipments(data.data);
      setMeta(data.meta);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to load shipments'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, fromDate, page, sortBy, sortOrder, status, toDate]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const clearSelection = () => {
    setSelectedShipmentIds([]);
  };

  const refreshAfterBulkAction = async (message: string) => {
    clearSelection();
    setFeedback({ type: 'success', message });
    await fetchShipments();
  };

  const handleSortChange = (value: string) => {
    const [field, order] = value.split(':');
    setSortBy(field);
    setSortOrder(order as 'asc' | 'desc');
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setFromDate('');
    setToDate('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
    clearSelection();
  };

  const toggleShipmentSelection = (shipmentId: string) => {
    setSelectedShipmentIds((currentSelection) =>
      currentSelection.includes(shipmentId)
        ? currentSelection.filter((currentId) => currentId !== shipmentId)
        : [...currentSelection, shipmentId],
    );
  };

  const selectedOnCurrentPage = shipments.filter((shipment) => selectedShipmentIds.includes(shipment.shipmentId)).length;
  const allSelectedOnCurrentPage = shipments.length > 0 && selectedOnCurrentPage === shipments.length;

  const toggleSelectAllOnCurrentPage = () => {
    setSelectedShipmentIds((currentSelection) => {
      if (allSelectedOnCurrentPage) {
        return currentSelection.filter(
          (shipmentId) => !shipments.some((shipment) => shipment.shipmentId === shipmentId),
        );
      }

      const nextSelection = new Set(currentSelection);
      shipments.forEach((shipment) => nextSelection.add(shipment.shipmentId));
      return Array.from(nextSelection);
    });
  };

  const ensureSelection = () => {
    if (selectedShipmentIds.length === 0) {
      setFeedback({ type: 'error', message: 'Select at least one shipment before using a bulk action.' });
      return false;
    }
    return true;
  };

  const runBulkAction = async (
    actionKey: 'status' | 'archive' | 'delete' | 'warehouse',
    action: () => Promise<void>,
  ) => {
    if (!ensureSelection()) {
      return;
    }

    try {
      setProcessingAction(actionKey);
      setFeedback(null);
      await action();
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: getErrorMessage(err, 'Bulk shipment action failed'),
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (bulkStatus === 'Delivered' && !bulkDeliveredAt) {
      setFeedback({ type: 'error', message: 'Delivered shipments require an actual delivery date.' });
      return;
    }

    await runBulkAction('status', async () => {
      const result = await shipmentsApi.bulkUpdateStatus(
        selectedShipmentIds,
        bulkStatus,
        bulkStatus === 'Delivered' ? bulkDeliveredAt : undefined,
      );
      await refreshAfterBulkAction(`Updated ${result.processedCount} shipment${result.processedCount === 1 ? '' : 's'} to ${bulkStatus}.`);
    });
  };

  const handleBulkAssignWarehouse = async () => {
    if (!bulkWarehouse.trim()) {
      setFeedback({ type: 'error', message: 'Enter a warehouse name before assigning shipments.' });
      return;
    }

    await runBulkAction('warehouse', async () => {
      const result = await shipmentsApi.bulkAssignWarehouse(selectedShipmentIds, bulkWarehouse.trim());
      setBulkWarehouse('');
      await refreshAfterBulkAction(`Assigned ${result.processedCount} shipment${result.processedCount === 1 ? '' : 's'} to ${result.assignedWarehouse}.`);
    });
  };

  const handleBulkArchive = async () => {
    if (!window.confirm(`Archive ${selectedShipmentIds.length} selected shipment${selectedShipmentIds.length === 1 ? '' : 's'}?`)) {
      return;
    }

    await runBulkAction('archive', async () => {
      const result = await shipmentsApi.bulkArchiveShipments(selectedShipmentIds);
      await refreshAfterBulkAction(`Archived ${result.processedCount} shipment${result.processedCount === 1 ? '' : 's'}.`);
    });
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Soft delete ${selectedShipmentIds.length} selected shipment${selectedShipmentIds.length === 1 ? '' : 's'}?`)) {
      return;
    }

    await runBulkAction('delete', async () => {
      const result = await shipmentsApi.bulkDeleteShipments(selectedShipmentIds);
      await refreshAfterBulkAction(`Soft deleted ${result.processedCount} shipment${result.processedCount === 1 ? '' : 's'}.`);
    });
  };

  const hasActiveFilters = search || status || fromDate || toDate;

  if (loading && shipments.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Shipments" subtitle="Monitor in-flight and scheduled cargo movements." />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-200 lg:w-80" />
            <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-200 lg:w-48" />
            <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-200 lg:w-64" />
            <div className="h-12 w-full animate-pulse rounded-2xl bg-slate-200 lg:w-48" />
          </div>
          <TableSkeleton rows={8} columns={7} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Shipments" subtitle="Monitor in-flight and scheduled cargo movements." />
        <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
          <p className="text-xl font-semibold text-red-700">Error</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <Button variant="primary" size="md" className="mt-4" onClick={fetchShipments}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Shipments" subtitle="Monitor in-flight and scheduled cargo movements." />

      <Card className="p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Filters</h3>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all filters
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by ID or route..."
          />
          <StatusFilter
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={statusOptions}
          />
          <DateFilter
            fromDate={fromDate}
            toDate={toDate}
            onFromDateChange={(value) => {
              setFromDate(value);
              setPage(1);
            }}
            onToDateChange={(value) => {
              setToDate(value);
              setPage(1);
            }}
          />
          <SortSelect
            value={`${sortBy}:${sortOrder}`}
            onChange={handleSortChange}
            options={sortOptions}
          />
        </div>
      </Card>

      <Card
        title="All Shipments"
        subtitle={`Showing ${shipments.length} of ${meta?.totalItems || 0} shipments`}
      >
<<<<<<< HEAD
        <div className="mb-6 space-y-4 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
              <p className="text-sm text-slate-600">
                {selectedShipmentIds.length} shipment{selectedShipmentIds.length === 1 ? '' : 's'} selected
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={clearSelection} disabled={selectedShipmentIds.length === 0 || processingAction !== null}>
                Clear selection
              </Button>
              <Button variant="secondary" size="sm" onClick={fetchShipments} disabled={processingAction !== null}>
                Refresh
              </Button>
            </div>
          </div>

          {feedback && (
            <div className={`rounded-2xl border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}>
              {feedback.message}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1.4fr_auto_auto]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Update status</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={bulkStatus}
                  onChange={(event) => setBulkStatus(event.target.value as Shipment['currentStatus'])}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                >
                  {statusOptions.filter((option) => option.value).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={bulkDeliveredAt}
                  onChange={(event) => setBulkDeliveredAt(event.target.value)}
                  disabled={bulkStatus !== 'Delivered'}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 disabled:bg-slate-100"
                />
              </div>
              <Button
                variant="primary"
                size="sm"
                className="mt-3 w-full"
                loading={processingAction === 'status'}
                disabled={processingAction !== null}
                onClick={handleBulkStatusUpdate}
              >
                Apply status
              </Button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Assign warehouse</p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={bulkWarehouse}
                  onChange={(event) => setBulkWarehouse(event.target.value)}
                  placeholder="Warehouse name"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                />
                <Button
                  variant="primary"
                  size="sm"
                  className="sm:min-w-[148px]"
                  loading={processingAction === 'warehouse'}
                  disabled={processingAction !== null}
                  onClick={handleBulkAssignWarehouse}
                >
                  Assign
=======
        {showBulkActions ? (
          <div className="mb-6 space-y-4 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Bulk actions</p>
                <p className="text-sm text-slate-600">
                  {selectedShipmentIds.length} shipment{selectedShipmentIds.length === 1 ? '' : 's'} selected
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={clearSelection} disabled={selectedShipmentIds.length === 0 || processingAction !== null}>
                  Clear selection
                </Button>
                <Button variant="secondary" size="sm" onClick={fetchShipments} disabled={processingAction !== null}>
                  Refresh
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                </Button>
              </div>
            </div>

<<<<<<< HEAD
            <Button
              variant="secondary"
              size="md"
              className="w-full xl:w-auto"
              loading={processingAction === 'archive'}
              disabled={processingAction !== null}
              onClick={handleBulkArchive}
            >
              Archive selected
            </Button>

            <Button
              variant="ghost"
              size="md"
              className="w-full border border-red-200 text-red-600 hover:bg-red-50 xl:w-auto"
              loading={processingAction === 'delete'}
              disabled={processingAction !== null}
              onClick={handleBulkDelete}
            >
              Soft delete
            </Button>
          </div>
        </div>
=======
            {feedback && (
              <div className={`rounded-2xl border px-4 py-3 text-sm ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}>
                {feedback.message}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1.4fr_auto_auto]">
              {canManageShipments && (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Update status</p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <select
                        value={bulkStatus}
                        onChange={(event) => setBulkStatus(event.target.value as Shipment['currentStatus'])}
                        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                      >
                        {statusOptions.filter((option) => option.value).map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={bulkDeliveredAt}
                        onChange={(event) => setBulkDeliveredAt(event.target.value)}
                        disabled={bulkStatus !== 'Delivered'}
                        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 disabled:bg-slate-100"
                      />
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-3 w-full"
                      loading={processingAction === 'status'}
                      disabled={processingAction !== null}
                      onClick={handleBulkStatusUpdate}
                    >
                      Apply status
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Assign warehouse</p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={bulkWarehouse}
                        onChange={(event) => setBulkWarehouse(event.target.value)}
                        placeholder="Warehouse name"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        className="sm:min-w-[148px]"
                        loading={processingAction === 'warehouse'}
                        disabled={processingAction !== null}
                        onClick={handleBulkAssignWarehouse}
                      >
                        Assign
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {canArchiveShipments && (
                <>
                  <Button
                    variant="secondary"
                    size="md"
                    className="w-full xl:w-auto"
                    loading={processingAction === 'archive'}
                    disabled={processingAction !== null}
                    onClick={handleBulkArchive}
                  >
                    Archive selected
                  </Button>

                  <Button
                    variant="ghost"
                    size="md"
                    className="w-full border border-red-200 text-red-600 hover:bg-red-50 xl:w-auto"
                    loading={processingAction === 'delete'}
                    disabled={processingAction !== null}
                    onClick={handleBulkDelete}
                  >
                    Soft delete
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-[24px] border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {ROLE_LABELS[user?.role || ''] || 'Your role'} has read-only access to shipment records. Timeline and filter tools remain available, while update and archive actions are restricted.
          </div>
        )}
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

        {shipments.length === 0 ? (
          <EmptyState
            title="No shipments found"
            description="Try adjusting your filters or search criteria to find what you're looking for."
            action={
              <Button variant="primary" size="md" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <Table
              columns={[
<<<<<<< HEAD
                {
=======
                ...(showBulkActions ? [{
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                  key: 'select',
                  header: (
                    <input
                      type="checkbox"
                      checked={allSelectedOnCurrentPage}
                      onChange={toggleSelectAllOnCurrentPage}
                      aria-label="Select all shipments on this page"
                      className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                    />
                  ),
<<<<<<< HEAD
                  render: (row) => (
=======
                  render: (row: Shipment) => (
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                    <input
                      type="checkbox"
                      checked={selectedShipmentIds.includes(row.shipmentId)}
                      onChange={() => toggleShipmentSelection(row.shipmentId)}
                      aria-label={`Select shipment ${row.shipmentId}`}
                      className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                    />
                  ),
<<<<<<< HEAD
                },
=======
                }] : []),
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                {
                  key: 'shipmentId',
                  header: 'Shipment ID',
                  sortable: true,
                  render: (row) => <span className="font-semibold text-slate-900">{row.shipmentId}</span>,
                },
                {
                  key: 'currentStatus',
                  header: 'Status',
                  sortable: true,
                  render: (row) => (
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusToneMap[row.currentStatus]}`}>
                      {row.currentStatus}
                    </span>
                  ),
                },
                { key: 'origin', header: 'Origin', sortable: true },
                { key: 'destination', header: 'Destination', sortable: true },
                { key: 'currentLocation', header: 'Current Location' },
                {
                  key: 'assignedWarehouse',
                  header: 'Assigned Warehouse',
                  render: (row) => row.assignedWarehouse || 'Unassigned',
                },
                {
                  key: 'dispatchDate',
                  header: 'Dispatch Date',
                  sortable: true,
                  render: (row) => new Date(row.dispatchDate).toLocaleDateString(),
                },
                {
                  key: 'expectedDeliveryDate',
                  header: 'ETA',
                  sortable: true,
                  render: (row) => new Date(row.expectedDeliveryDate).toLocaleDateString(),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (row) => (
                    <Link to={`/shipments/${row.shipmentId}/timeline`} className="text-sm font-medium text-slate-600 transition hover:text-slate-900">
                      View Timeline
                    </Link>
                  ),
                },
              ]}
              data={shipments}
              keyExtractor={(row) => row.id}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={(key) => {
                if (sortBy === key) {
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                } else {
                  setSortBy(key);
                  setSortOrder('asc');
                }
                setPage(1);
              }}
            />

            {meta && meta.totalPages > 1 && (
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">
                  Page {page} of {meta.totalPages} • {meta.totalItems} total shipments
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1 || loading}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (meta.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= meta.totalPages - 2) {
                        pageNum = meta.totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          disabled={loading}
                          className={`h-9 w-9 rounded-xl text-sm font-medium transition disabled:opacity-50 ${
                            page === pageNum
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= meta.totalPages || loading}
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
  );
};

export default ShipmentsPage;
