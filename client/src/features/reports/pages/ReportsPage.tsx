import { useState, useEffect } from 'react';
import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import StatusFilter from '../../../components/common/StatusFilter';
import DateFilter from '../../../components/common/DateFilter';
import { reportsApi, ReportParams } from '../../../services/api/reports.service';

type ReportType = 'shipments' | 'delays' | 'transfers';

const ReportsPage = () => {
  const [reportType, setReportType] = useState<ReportType>('shipments');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [warehouse, setWarehouse] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Dispatched', value: 'Dispatched' },
    { label: 'In Transit', value: 'In Transit' },
    { label: 'At Warehouse', value: 'At Warehouse' },
    { label: 'Delayed', value: 'Delayed' },
    { label: 'Delivered', value: 'Delivered' },
  ];

  const reportTypeOptions = [
    { label: 'Shipments', value: 'shipments' },
    { label: 'Warehouse Transfers', value: 'transfers' },
    { label: 'Delay Reports', value: 'delays' },
  ];

  const fetchPreview = async () => {
    try {
      setLoading(true);
      setError(null);
      setPreviewData([]);

      const params: ReportParams = {
        status: status || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        warehouse: warehouse || undefined,
      };

      let res;
      if (reportType === 'shipments') {
        res = await reportsApi.previewShipments(params);
      } else if (reportType === 'delays') {
        res = await reportsApi.previewDelayReports(params);
      } else if (reportType === 'transfers') {
        res = await reportsApi.previewWarehouseTransfers(params);
      }
      
      if (res && res.data) {
        setPreviewData(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch preview data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setExportLoading(true);
      setError(null);
      
      const params: ReportParams = {
        status: status || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        warehouse: warehouse || undefined,
      };

      if (reportType === 'shipments') {
        await reportsApi.exportShipments(params);
      } else if (reportType === 'delays') {
        await reportsApi.exportDelayReports(params);
      } else if (reportType === 'transfers') {
        await reportsApi.exportWarehouseTransfers(params);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to export report');
    } finally {
      setExportLoading(false);
    }
  };

  const clearFilters = () => {
    setStatus('');
    setStartDate('');
    setEndDate('');
    setWarehouse('');
  };

  useEffect(() => {
    fetchPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType, status, startDate, endDate, warehouse]);

  const renderTableHeaders = () => {
    if (previewData.length === 0) return null;
    const keys = Object.keys(previewData[0]).filter(k => k !== '_id' && k !== '__v');
    return (
      <tr>
        {keys.map((key) => (
          <th key={key} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
            {key.replace(/([A-Z])/g, ' $1').trim()}
          </th>
        ))}
      </tr>
    );
  };

  const renderTableRows = () => {
    if (previewData.length === 0) return null;
    const keys = Object.keys(previewData[0]).filter(k => k !== '_id' && k !== '__v');
    
    // Show only up to 10 rows for preview
    const previewRows = previewData.slice(0, 10);
    
    return previewRows.map((row, idx) => (
      <tr key={idx} className="border-t border-slate-200">
        {keys.map((key) => (
          <td key={key} className="px-4 py-3 text-sm text-slate-900 whitespace-nowrap">
            {row[key] !== null && row[key] !== undefined ? String(row[key]) : '-'}
          </td>
        ))}
      </tr>
    ));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Access operational summaries and export-ready insights." />

      {error && (
        <div className="rounded-[28px] border border-red-200 bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold text-red-700">Error</p>
          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      )}

      <Card className="p-6">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Configuration</h3>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {reportTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Warehouse</label>
            <input
              type="text"
              placeholder="e.g. New York"
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <StatusFilter
            value={status}
            onChange={setStatus}
            options={statusOptions}
          />
        </div>
        
        <div className="grid grid-cols-1 mb-4">
           <DateFilter
            fromDate={startDate}
            toDate={endDate}
            onFromDateChange={setStartDate}
            onToDateChange={setEndDate}
          />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Preview Data</h3>
            <p className="text-sm text-slate-500">
              Showing top {Math.min(previewData.length, 10)} records of {previewData.length} total.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={handleExport}
            loading={exportLoading}
            disabled={previewData.length === 0}
          >
            Export to CSV
          </Button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading preview...</div>
          ) : previewData.length > 0 ? (
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                {renderTableHeaders()}
              </thead>
              <tbody className="bg-white">
                {renderTableRows()}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-slate-500">No records found for the selected filters.</div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;
