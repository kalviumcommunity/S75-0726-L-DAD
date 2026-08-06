import { useEffect, useState } from 'react';
<<<<<<< HEAD
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../../components/common/Card';
import DateFilter from '../../../components/common/DateFilter';
=======
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../../components/common/Card';
import DateFilter from '../../../components/common/DateFilter';
import WarehouseFilter from '../../../components/common/WarehouseFilter';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
import EmptyState from '../../../components/common/EmptyState';
import PageHeader from '../../../components/common/PageHeader';
import StatCard from '../../../features/dashboard/components/widgets/StatCard';
import Table from '../../../components/common/Table';
<<<<<<< HEAD
import { warehouseAnalyticsApi, type WarehouseAnalyticsData, type WarehouseStats } from '../../../services/api/warehouse-analytics.service';
=======
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import {
  warehouseAnalyticsApi,
  type WarehouseAnalyticsData,
  type WarehouseDetails,
  type WarehouseStats,
} from '../../../services/api/warehouse-analytics.service';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

const palette = ['#0f172a', '#2563eb', '#0f766e', '#f59e0b', '#dc2626', '#7c3aed', '#db2777', '#0891b2'];

const WarehouseAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<WarehouseAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
<<<<<<< HEAD
=======
  const [searchWarehouse, setSearchWarehouse] = useState<string>('');

  const [selectedWarehouse, setSelectedWarehouse] = useState<string | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [warehouseDetails, setWarehouseDetails] = useState<WarehouseDetails | null>(null);
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
<<<<<<< HEAD
        const data = await warehouseAnalyticsApi.getAnalytics({ fromDate: fromDate || undefined, toDate: toDate || undefined });
=======
        const data = await warehouseAnalyticsApi.getAnalytics({
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
        });
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
        setAnalytics(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load warehouse analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [fromDate, toDate]);

<<<<<<< HEAD
  const chartData = analytics?.warehouseStats.map(stat => ({
    warehouse: stat.warehouse.length > 15 ? stat.warehouse.substring(0, 15) + '...' : stat.warehouse,
=======
  const handleOpenDetails = async (warehouseName: string) => {
    setSelectedWarehouse(warehouseName);
    setDetailsLoading(true);
    setWarehouseDetails(null);
    setDetailsError(null);
    try {
      const data = await warehouseAnalyticsApi.getWarehouseDetails(warehouseName, {
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      });
      setWarehouseDetails(data);
    } catch (err: any) {
      setDetailsError(err.response?.data?.message || 'Failed to load warehouse details');
    } finally {
      setDetailsLoading(false);
    }
  };

  const filteredStats = analytics?.warehouseStats.filter((stat) =>
    stat.warehouse.toLowerCase().includes(searchWarehouse.trim().toLowerCase())
  ) || [];

  const chartData = filteredStats.map((stat) => ({
    warehouse: stat.warehouse.length > 15 ? `${stat.warehouse.substring(0, 15)}...` : stat.warehouse,
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    fullWarehouse: stat.warehouse,
    incoming: stat.incomingCount,
    outgoing: stat.outgoingCount,
    delayed: stat.delayedCount,
    atWarehouse: stat.atWarehouseCount,
<<<<<<< HEAD
  })) || [];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Warehouse Analytics" 
        subtitle="Monitor shipment throughput, delays, and performance across all warehouse locations."
      />
      
      <Card className="p-4 sm:p-6">
        <DateFilter 
          fromDate={fromDate} 
          toDate={toDate} 
          onFromDateChange={setFromDate} 
          onToDateChange={setToDate} 
        />
=======
  }));

  const delayedWarehouses = filteredStats.filter((w) => w.delayedCount > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse Analytics"
        subtitle="Monitor shipment throughput, delays, and operational performance across all warehouse locations."
      />

      <Card className="p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <DateFilter
              fromDate={fromDate}
              toDate={toDate}
              onFromDateChange={setFromDate}
              onToDateChange={setToDate}
            />
            <div className="w-64">
              <WarehouseFilter
                value={searchWarehouse}
                onChange={setSearchWarehouse}
                placeholder="Filter by warehouse..."
              />
            </div>
          </div>
          {(fromDate || toDate || searchWarehouse) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFromDate('');
                setToDate('');
                setSearchWarehouse('');
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : analytics ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Incoming"
              value={analytics.totals.totalIncoming.toLocaleString()}
              subtitle="Across all warehouses"
              accent="sky"
            />
            <StatCard
              title="Total Outgoing"
              value={analytics.totals.totalOutgoing.toLocaleString()}
              subtitle="Across all warehouses"
              accent="emerald"
            />
            <StatCard
              title="Delayed Shipments"
              value={analytics.totals.totalDelayed.toLocaleString()}
              subtitle="Currently delayed"
              accent="rose"
            />
            <StatCard
              title="At Warehouse"
              value={analytics.totals.totalAtWarehouse.toLocaleString()}
              subtitle="Currently at warehouse"
              accent="amber"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
<<<<<<< HEAD
            <Card title="Warehouse Statistics" subtitle="Detailed breakdown by warehouse location.">
              {analytics.warehouseStats.length === 0 ? (
                <EmptyState title="No warehouse data" description="No shipment data available for the selected period." />
              ) : (
                <Table
                  data={analytics.warehouseStats}
                  keyExtractor={(item: WarehouseStats) => item.warehouse}
                  columns={[
                    { 
                      key: 'warehouse', 
                      header: 'Warehouse', 
                      render: (item: WarehouseStats) => (
                        <span className="font-medium text-slate-900">{item.warehouse}</span>
                      )
                    },
                    { 
                      key: 'incoming', 
                      header: 'Incoming', 
                      render: (item: WarehouseStats) => (
                        <span className="text-sky-700">{item.incomingCount.toLocaleString()}</span>
                      )
                    },
                    { 
                      key: 'outgoing', 
                      header: 'Outgoing', 
                      render: (item: WarehouseStats) => (
                        <span className="text-emerald-700">{item.outgoingCount.toLocaleString()}</span>
                      )
                    },
                    { 
                      key: 'atWarehouse', 
                      header: 'At Warehouse', 
                      render: (item: WarehouseStats) => (
                        <span className="text-amber-700">{item.atWarehouseCount.toLocaleString()}</span>
                      )
                    },
                    { 
                      key: 'delayed', 
                      header: 'Delayed', 
=======
            <Card
              title="Warehouse Statistics"
              subtitle="Detailed throughput by warehouse. Click a row to view drill-down details."
            >
              {filteredStats.length === 0 ? (
                <EmptyState title="No warehouse data" description="No matching warehouse records found for the selected filters." />
              ) : (
                <Table
                  data={filteredStats}
                  keyExtractor={(item: WarehouseStats) => item.warehouse}
                  columns={[
                    {
                      key: 'warehouse',
                      header: 'Warehouse',
                      render: (item: WarehouseStats) => (
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(item.warehouse)}
                          className="font-medium text-blue-600 hover:underline text-left"
                        >
                          {item.warehouse}
                        </button>
                      ),
                    },
                    {
                      key: 'incoming',
                      header: 'Incoming',
                      render: (item: WarehouseStats) => (
                        <span className="text-sky-700">{item.incomingCount.toLocaleString()}</span>
                      ),
                    },
                    {
                      key: 'outgoing',
                      header: 'Outgoing',
                      render: (item: WarehouseStats) => (
                        <span className="text-emerald-700">{item.outgoingCount.toLocaleString()}</span>
                      ),
                    },
                    {
                      key: 'atWarehouse',
                      header: 'At Warehouse',
                      render: (item: WarehouseStats) => (
                        <span className="text-amber-700">{item.atWarehouseCount.toLocaleString()}</span>
                      ),
                    },
                    {
                      key: 'delayed',
                      header: 'Delayed',
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                      render: (item: WarehouseStats) => (
                        <span className={`font-semibold ${item.delayedCount > 0 ? 'text-red-700' : 'text-slate-500'}`}>
                          {item.delayedCount.toLocaleString()}
                        </span>
<<<<<<< HEAD
                      )
                    },
                    { 
                      key: 'throughput', 
                      header: 'Total Throughput', 
                      render: (item: WarehouseStats) => (
                        <span className="font-semibold text-slate-900">{item.totalThroughput.toLocaleString()}</span>
                      )
=======
                      ),
                    },
                    {
                      key: 'throughput',
                      header: 'Total Throughput',
                      render: (item: WarehouseStats) => (
                        <span className="font-semibold text-slate-900">{item.totalThroughput.toLocaleString()}</span>
                      ),
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                    },
                  ]}
                />
              )}
            </Card>

<<<<<<< HEAD
            <Card title="Warehouse Throughput Chart" subtitle="Visual comparison of shipment volumes by warehouse.">
=======
            <Card title="Warehouse Throughput Chart" subtitle="Visual comparison of incoming vs. outgoing volumes by warehouse.">
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
              {chartData.length === 0 ? (
                <EmptyState title="No chart data" description="No data available for visualization." />
              ) : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
<<<<<<< HEAD
                      <XAxis 
                        type="number" 
                        tick={{ fontSize: 12, fill: '#64748b' }} 
                        axisLine={false} 
                        tickLine={false}
                      />
=======
                      <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                      <YAxis
                        type="category"
                        dataKey="warehouse"
                        width={120}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '16px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                        cursor={{ fill: '#f8fafc' }}
                        labelFormatter={(label) => {
<<<<<<< HEAD
                          const item = chartData.find(d => d.warehouse === label);
                          return item?.fullWarehouse || label;
                        }}
                        formatter={(value: unknown, name: unknown) => [
                          (value as number)?.toLocaleString() || 0,
                          name === 'incoming' ? 'Incoming' : name === 'outgoing' ? 'Outgoing' : name === 'delayed' ? 'Delayed' : 'At Warehouse'
                        ]}
                      />
                      <Bar dataKey="incoming" name="Incoming" fill="#0ea5e9" radius={[0, 4, 4, 0]} stackId="a">
                        {chartData.map((entry, index) => (
                          <Cell key={`incoming-${index}`} fill={palette[index % palette.length]} />
                        ))}
                      </Bar>
                      <Bar dataKey="outgoing" name="Outgoing" fill="#10b981" radius={[0, 4, 4, 0]} stackId="a">
                        {chartData.map((entry, index) => (
                          <Cell key={`outgoing-${index}`} fill={palette[(index + 2) % palette.length]} />
                        ))}
                      </Bar>
=======
                          const item = chartData.find((d) => d.warehouse === label);
                          return item?.fullWarehouse || label;
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Bar dataKey="incoming" name="Incoming" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="outgoing" name="Outgoing" fill="#10b981" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="atWarehouse" name="At Warehouse" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="delayed" name="Delayed" fill="#ef4444" radius={[0, 4, 4, 0]} />
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <Card title="Delayed Shipments by Warehouse" subtitle="Warehouses with the highest delay counts.">
<<<<<<< HEAD
            {analytics.warehouseStats.filter(w => w.delayedCount > 0).length === 0 ? (
=======
            {delayedWarehouses.length === 0 ? (
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
              <EmptyState title="No delays" description="Great! No delayed shipments reported in any warehouse." />
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
<<<<<<< HEAD
                  <BarChart 
                    data={analytics.warehouseStats.filter(w => w.delayedCount > 0)} 
                    margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
=======
                  <BarChart data={delayedWarehouses} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                      dataKey="warehouse"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
<<<<<<< HEAD
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#64748b' }} 
                      axisLine={false} 
                      tickLine={false}
                    />
=======
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                      cursor={{ fill: '#fef2f2' }}
                      formatter={(value: unknown) => [(value as number)?.toLocaleString() || 0, 'Delayed Shipments']}
                    />
                    <Bar dataKey="delayedCount" name="Delayed Shipments" fill="#dc2626" radius={[8, 8, 0, 0]}>
<<<<<<< HEAD
                      {analytics.warehouseStats.filter(w => w.delayedCount > 0).map((entry, index) => (
=======
                      {delayedWarehouses.map((entry, index) => (
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
                        <Cell key={entry.warehouse} fill={palette[index % palette.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      ) : null}
<<<<<<< HEAD
=======

      <Modal
        isOpen={Boolean(selectedWarehouse)}
        onClose={() => {
          setSelectedWarehouse(null);
          setWarehouseDetails(null);
          setDetailsError(null);
        }}
        title={`Warehouse Details: ${selectedWarehouse || ''}`}
        footer={
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedWarehouse(null);
              setWarehouseDetails(null);
              setDetailsError(null);
            }}
          >
            Close
          </Button>
        }
      >
        {detailsLoading ? (
          <div className="space-y-4 p-4">
            <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : detailsError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {detailsError}
          </div>
        ) : warehouseDetails ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-sky-50 p-3 text-center">
                <p className="text-xs font-semibold uppercase text-sky-600">Incoming</p>
                <p className="text-lg font-bold text-sky-900">{warehouseDetails.summary.incomingCount}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-center">
                <p className="text-xs font-semibold uppercase text-emerald-600">Outgoing</p>
                <p className="text-lg font-bold text-emerald-900">{warehouseDetails.summary.outgoingCount}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-center">
                <p className="text-xs font-semibold uppercase text-amber-600">At Hub</p>
                <p className="text-lg font-bold text-amber-900">{warehouseDetails.summary.atWarehouseCount}</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 text-center">
                <p className="text-xs font-semibold uppercase text-rose-600">Delayed</p>
                <p className="text-lg font-bold text-rose-900">{warehouseDetails.summary.delayedCount}</p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Total Operational Shipments</h4>
              <p className="text-sm text-slate-700">
                Found <span className="font-semibold text-slate-900">{warehouseDetails.summary.totalShipments}</span> shipments linked to this location.
              </p>
            </div>
          </div>
        ) : (
          <EmptyState title="No details found" description="Unable to retrieve metrics for this warehouse." />
        )}
      </Modal>
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
    </div>
  );
};

export default WarehouseAnalyticsPage;
