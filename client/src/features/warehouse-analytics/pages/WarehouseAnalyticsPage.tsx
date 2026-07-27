import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../../components/common/Card';
import DateFilter from '../../../components/common/DateFilter';
import EmptyState from '../../../components/common/EmptyState';
import PageHeader from '../../../components/common/PageHeader';
import StatCard from '../../../features/dashboard/components/widgets/StatCard';
import Table from '../../../components/common/Table';
import { warehouseAnalyticsApi, type WarehouseAnalyticsData, type WarehouseStats } from '../../../services/api/warehouse-analytics.service';

const palette = ['#0f172a', '#2563eb', '#0f766e', '#f59e0b', '#dc2626', '#7c3aed', '#db2777', '#0891b2'];

const WarehouseAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<WarehouseAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await warehouseAnalyticsApi.getAnalytics({ fromDate: fromDate || undefined, toDate: toDate || undefined });
        setAnalytics(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load warehouse analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [fromDate, toDate]);

  const chartData = analytics?.warehouseStats.map(stat => ({
    warehouse: stat.warehouse.length > 15 ? stat.warehouse.substring(0, 15) + '...' : stat.warehouse,
    fullWarehouse: stat.warehouse,
    incoming: stat.incomingCount,
    outgoing: stat.outgoingCount,
    delayed: stat.delayedCount,
    atWarehouse: stat.atWarehouseCount,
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
                      render: (item: WarehouseStats) => (
                        <span className={`font-semibold ${item.delayedCount > 0 ? 'text-red-700' : 'text-slate-500'}`}>
                          {item.delayedCount.toLocaleString()}
                        </span>
                      )
                    },
                    { 
                      key: 'throughput', 
                      header: 'Total Throughput', 
                      render: (item: WarehouseStats) => (
                        <span className="font-semibold text-slate-900">{item.totalThroughput.toLocaleString()}</span>
                      )
                    },
                  ]}
                />
              )}
            </Card>

            <Card title="Warehouse Throughput Chart" subtitle="Visual comparison of shipment volumes by warehouse.">
              {chartData.length === 0 ? (
                <EmptyState title="No chart data" description="No data available for visualization." />
              ) : (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        type="number" 
                        tick={{ fontSize: 12, fill: '#64748b' }} 
                        axisLine={false} 
                        tickLine={false}
                      />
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
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <Card title="Delayed Shipments by Warehouse" subtitle="Warehouses with the highest delay counts.">
            {analytics.warehouseStats.filter(w => w.delayedCount > 0).length === 0 ? (
              <EmptyState title="No delays" description="Great! No delayed shipments reported in any warehouse." />
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={analytics.warehouseStats.filter(w => w.delayedCount > 0)} 
                    margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="warehouse"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#64748b' }} 
                      axisLine={false} 
                      tickLine={false}
                    />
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
                      {analytics.warehouseStats.filter(w => w.delayedCount > 0).map((entry, index) => (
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
    </div>
  );
};

export default WarehouseAnalyticsPage;
