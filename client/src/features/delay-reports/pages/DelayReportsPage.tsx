import { useCallback, useEffect, useMemo, useState } from 'react';
import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Table from '../../../components/common/Table';
import TableSkeleton from '../../../components/common/TableSkeleton';
import SearchInput from '../../../components/common/SearchInput';
import StatusFilter from '../../../components/common/StatusFilter';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import { useAuth } from '../../../context/auth/AuthContext';
import { delayReportsApi, type DelayReport } from '../../../services/api/delay-reports.service';
import { USER_ROLES } from '../../../utils/permissions';

type FeedbackState = {
  type: 'success' | 'error';
  message: string;
} | null;

const categoryToneMap: Record<string, string> = {
  Weather: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50',
  'Vehicle Issue': 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200 dark:border-red-900/50',
  'Warehouse Delay': 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50',
  Customs: 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200 dark:border-purple-900/50',
  Traffic: 'bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50',
  Other: 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-350 border border-slate-200 dark:border-slate-700/50',
};

const DelayReportsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<DelayReport[]>([]);
  const [meta, setMeta] = useState<{ page: number; limit: number; totalItems: number; totalPages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [searchShipment, setSearchShipment] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [page, setPage] = useState(1);

  // Form State
  const [formShipmentId, setFormShipmentId] = useState('');
  const [formCategory, setFormCategory] = useState('Weather');
  const [formReason, setFormReason] = useState('');
  const [formRemarks, setFormRemarks] = useState('');
  const [formTimestamp, setFormTimestamp] = useState('');

  const canManage = user?.role === USER_ROLES.MANAGER || user?.role === USER_ROLES.COORDINATOR;
  const isManager = user?.role === USER_ROLES.MANAGER;

  const categoryOptions = useMemo(() => [
    { label: 'All Categories', value: '' },
    { label: 'Weather', value: 'Weather' },
    { label: 'Vehicle Issue', value: 'Vehicle Issue' },
    { label: 'Warehouse Delay', value: 'Warehouse Delay' },
    { label: 'Customs', value: 'Customs' },
    { label: 'Traffic', value: 'Traffic' },
    { label: 'Other', value: 'Other' },
  ], []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchShipment.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchShipment]);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await delayReportsApi.getDelayReports({
        page,
        limit: 10,
        shipmentId: debouncedSearch || undefined,
        delayCategory: category || undefined,
        includeArchived: isManager || user?.role === USER_ROLES.ANALYST ? includeArchived : false,
      });
      setReports(res.data);
      setMeta(res.meta);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch delay reports');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, includeArchived, page, isManager, user?.role]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formShipmentId.trim() || !formReason.trim()) {
      setFeedback({ type: 'error', message: 'Shipment ID and delay reason are required.' });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);
      await delayReportsApi.createDelayReport({
        shipmentId: formShipmentId.trim(),
        delayCategory: formCategory,
        delayReason: formReason.trim(),
        remarks: formRemarks.trim() || undefined,
        delayTimestamp: formTimestamp ? new Date(formTimestamp).toISOString() : undefined,
      });

      setFeedback({ type: 'success', message: 'Delay report submitted successfully!' });
      // Reset form
      setFormShipmentId('');
      setFormReason('');
      setFormRemarks('');
      setFormTimestamp('');
      setPage(1);
      fetchReports();
    } catch (err: any) {
      const details = err?.response?.data?.details;
      const errorMsg = Array.isArray(details) ? details.join(' ') : err?.response?.data?.message || 'Failed to submit delay report.';
      setFeedback({ type: 'error', message: errorMsg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleArchiveReport = async (id: string, isCurrentlyArchived: boolean) => {
    try {
      setFeedback(null);
      if (isCurrentlyArchived) {
        await delayReportsApi.restoreDelayReport(id);
        setFeedback({ type: 'success', message: 'Delay report restored successfully.' });
      } else {
        await delayReportsApi.archiveDelayReport(id);
        setFeedback({ type: 'success', message: 'Delay report archived successfully.' });
      }
      fetchReports();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.response?.data?.message || 'Failed to toggle archive status.' });
    }
  };

  const clearFilters = () => {
    setSearchShipment('');
    setCategory('');
    setIncludeArchived(false);
    setPage(1);
  };

  if (loading && reports.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Alerts & Delay Reports" subtitle="Review, log, and resolve cargo delay exceptions." />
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
      <PageHeader title="Alerts & Delay Reports" subtitle="Review, log, and resolve cargo delay exceptions." />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Main List Table */}
        <div className="xl:col-span-2 space-y-6">
          {/* Filters Card */}
          <Card className="p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Filter Reports</h3>
              {(searchShipment || category || includeArchived) && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear all filters
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 items-center">
              <SearchInput
                value={searchShipment}
                onChange={(val) => {
                  setSearchShipment(val);
                  setPage(1);
                }}
                placeholder="Search shipment ID..."
              />
              <StatusFilter
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  setPage(1);
                }}
                options={categoryOptions}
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
                  Show Archived Alerts
                </label>
              )}
            </div>
          </Card>

          {/* List Card */}
          <Card title="Active Alerts" subtitle="Overview of logged operational delays.">
            {error && (
              <div className="mb-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-4 text-sm text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            {reports.length === 0 ? (
              <EmptyState
                title="No delay reports found"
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
                      render: (row: DelayReport) => (
                        <span className="font-bold text-blue-600 dark:text-blue-400">
                          {row.shipment?.shipmentId || 'N/A'}
                        </span>
                      ),
                    },
                    {
                      key: 'delayCategory',
                      header: 'Category',
                      render: (row: DelayReport) => (
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryToneMap[row.delayCategory] || ''}`}>
                          {row.delayCategory}
                        </span>
                      ),
                    },
                    {
                      key: 'delayReason',
                      header: 'Delay Reason',
                      render: (row: DelayReport) => (
                        <span className="text-slate-700 dark:text-slate-300 text-sm line-clamp-2" title={row.delayReason}>
                          {row.delayReason}
                        </span>
                      ),
                    },
                    {
                      key: 'delayTimestamp',
                      header: 'Timestamp',
                      render: (row: DelayReport) => new Date(row.delayTimestamp).toLocaleString(),
                    },
                    {
                      key: 'reportedBy',
                      header: 'Reported By',
                      render: (row: DelayReport) => (
                        <span className="text-xs text-slate-500">
                          {typeof row.reportedBy === 'object' ? row.reportedBy?.fullName : row.reportedBy}
                        </span>
                      ),
                    },
                    ...(isManager
                      ? [
                          {
                            key: 'actions',
                            header: 'Action',
                            render: (row: DelayReport) => (
                              <Button
                                variant="ghost"
                                size="sm"
                                className={`text-xs font-semibold ${row.isArchived ? 'text-emerald-600 hover:text-emerald-700' : 'text-amber-600 hover:text-amber-700'}`}
                                onClick={() => handleArchiveReport(row.id, row.isArchived)}
                              >
                                {row.isArchived ? 'Restore' : 'Archive'}
                              </Button>
                            ),
                          },
                        ]
                      : []),
                  ]}
                  data={reports}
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

        {/* Submit Delay Form Card */}
        <div>
          {canManage ? (
            <Card title="Report Logistics Delay" subtitle="Submit a delay exception log.">
              {feedback && (
                <div className={`mb-4 rounded-2xl border px-4 py-3 text-sm animate-dropdown ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50'
                    : 'border-red-200 bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/50'
                }`}>
                  {feedback.message}
                </div>
              )}

              <form onSubmit={handleCreateReport} className="space-y-4">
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
                  Delay Category *
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-10 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  >
                    <option value="Weather">Weather</option>
                    <option value="Vehicle Issue">Vehicle Issue</option>
                    <option value="Warehouse Delay">Warehouse Delay</option>
                    <option value="Customs">Customs</option>
                    <option value="Traffic">Traffic</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Delay Timestamp (Optional)
                  <input
                    type="datetime-local"
                    value={formTimestamp}
                    onChange={(e) => setFormTimestamp(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Delay Reason *
                  <textarea
                    required
                    rows={3}
                    placeholder="Specify the cause of the delay (at least 3 characters)..."
                    value={formReason}
                    onChange={(e) => setFormReason(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 resize-none"
                  />
                </label>

                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 space-y-2">
                  Remarks / Action Plan (Optional)
                  <textarea
                    rows={2}
                    placeholder="Proposed routing overrides or carrier updates..."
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
                  Submit Delay Report
                </Button>
              </form>
            </Card>
          ) : (
            <div className="rounded-[28px] border border-blue-200 bg-blue-50/50 p-6 text-sm text-blue-800 leading-relaxed dark:bg-blue-950/20 dark:border-blue-900/50 dark:text-blue-400">
              <p className="font-bold">Read-Only Mode</p>
              <p className="mt-1">
                Your account is in read-only mode for delay logs. Submitting delay exceptions requires a Manager or Coordinator account.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DelayReportsPage;
