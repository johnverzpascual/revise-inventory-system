import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Package, PackageOpen, AlertTriangle, Activity, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { RawMaterial, FinishedProduct, ActivityLog } from '../types/inventory';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';
import { motion } from 'motion/react';

interface DashboardTabProps {
  rawMaterials: RawMaterial[];
  finishedProducts: FinishedProduct[];
  activityLog: ActivityLog[];
}

const CHART_COLORS = {
  primary: '#0a2647',
  secondary: '#d4af37',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
};

const PIE_COLORS = ['#0a2647', '#d4af37', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function DashboardTab({ rawMaterials, finishedProducts, activityLog }: DashboardTabProps) {
  // Calculate key metrics
  const totalProducts = finishedProducts.reduce((sum, p) => sum + p.stock, 0);
  const totalMaterials = rawMaterials.reduce((sum, m) => sum + m.stock, 0);
  const lowStockMaterials = rawMaterials.filter(m => m.stock < 20);
  const totalActivities = activityLog.length;

  // Calculate recent activity trend (last 7 days)
  const activityTrend = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, 'MMM dd'),
        activities: 0,
      };
    });

    activityLog.forEach(log => {
      const logDate = format(new Date(log.timestamp), 'MMM dd');
      const dayIndex = last7Days.findIndex(d => d.date === logDate);
      if (dayIndex !== -1) {
        last7Days[dayIndex].activities += 1;
      }
    });

    return last7Days;
  }, [activityLog]);

  // Stock levels comparison (Products vs Materials)
  const stockComparison = useMemo(() => {
    return [
      { name: 'Finished Products', value: totalProducts, fill: CHART_COLORS.primary },
      { name: 'Raw Materials', value: totalMaterials, fill: CHART_COLORS.secondary },
    ];
  }, [totalProducts, totalMaterials]);

  // Material stock levels for bar chart
  const materialStockData = useMemo(() => {
    return rawMaterials.map(m => ({
      name: m.name,
      stock: m.stock,
      status: m.stock < 20 ? 'Low' : m.stock < 50 ? 'Medium' : 'Good',
    }));
  }, [rawMaterials]);

  // Product stock distribution
  const productStockData = useMemo(() => {
    return finishedProducts.map(p => ({
      name: p.name,
      stock: p.stock,
    }));
  }, [finishedProducts]);

  // Recent activity breakdown
  const activityBreakdown = useMemo(() => {
    const breakdown: { [key: string]: number } = {
      'Products Added': 0,
      'Products Used': 0,
      'Materials Added': 0,
      'Materials Deducted': 0,
    };

    activityLog.forEach(log => {
      switch (log.action) {
        case 'PRODUCT_ADDED':
          breakdown['Products Added'] += log.quantity;
          break;
        case 'PRODUCT_DEDUCTED':
          breakdown['Products Used'] += log.quantity;
          break;
        case 'MATERIAL_ADDED':
          breakdown['Materials Added'] += log.quantity;
          break;
        case 'MATERIAL_DEDUCTED':
          breakdown['Materials Deducted'] += log.quantity;
          break;
      }
    });

    return Object.entries(breakdown).map(([name, value]) => ({ name, value }));
  }, [activityLog]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-primary/95 to-primary/80 rounded-2xl p-6 shadow-xl border border-secondary/20"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl font-bold text-secondary mb-2 tracking-wide">Dashboard Overview</h2>
        <p className="text-secondary/90 text-base tracking-wide italic font-light">
          "Preserving the brilliance of the past for the light of the future."
        </p>
      </motion.div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Products */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-2 border-primary/20 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
            <CardContent className="pt-6 relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Finished Products</p>
                  <h3 className="text-3xl font-bold text-primary mt-2">{totalProducts}</h3>
                  <p className="text-xs text-gray-500 mt-1">{finishedProducts.length} types</p>
                </div>
                <div className="bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg">
                  <Package className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Total Materials */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-2 border-secondary/20 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
            <CardContent className="pt-6 relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Raw Materials</p>
                  <h3 className="text-3xl font-bold text-primary mt-2">{totalMaterials}</h3>
                  <p className="text-xs text-gray-500 mt-1">{rawMaterials.length} types</p>
                </div>
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-3 rounded-xl shadow-lg">
                  <PackageOpen className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Low Stock Alerts */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className={`border-2 shadow-lg hover:shadow-xl transition-shadow overflow-hidden ${
            lowStockMaterials.length > 0 ? 'border-red-300 bg-red-50/50' : 'border-green-300 bg-green-50/50'
          }`}>
            <CardContent className="pt-6 relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
                  <h3 className={`text-3xl font-bold mt-2 ${
                    lowStockMaterials.length > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {lowStockMaterials.length}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">materials &lt; 20 units</p>
                </div>
                <div className={`p-3 rounded-xl shadow-lg ${
                  lowStockMaterials.length > 0 
                    ? 'bg-gradient-to-br from-red-500 to-red-600' 
                    : 'bg-gradient-to-br from-green-500 to-green-600'
                }`}>
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Total Activities */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <Card className="border-2 border-blue-300 bg-blue-50/50 shadow-lg hover:shadow-xl transition-shadow overflow-hidden">
            <CardContent className="pt-6 relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Activities</p>
                  <h3 className="text-3xl font-bold text-blue-600 mt-2">{totalActivities}</h3>
                  <p className="text-xs text-gray-500 mt-1">all-time transactions</p>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Trend Chart */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="border-2 border-secondary/20 shadow-xl">
            <CardHeader className="bg-gradient-to-br from-primary/5 to-transparent border-b-2 border-secondary/20">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg">
                  <TrendingUp className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <CardTitle className="text-primary">Activity Trend</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Last 7 days activity volume</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={activityTrend}>
                  <defs>
                    <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="date" tick={{ fill: CHART_COLORS.primary }} />
                  <YAxis tick={{ fill: CHART_COLORS.primary }} />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '2px solid #d4af37',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="activities" 
                    stroke={CHART_COLORS.primary} 
                    fillOpacity={1} 
                    fill="url(#activityGradient)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stock Comparison Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="border-2 border-secondary/20 shadow-xl">
            <CardHeader className="bg-gradient-to-br from-secondary/10 to-transparent border-b-2 border-secondary/20">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-3 rounded-xl shadow-lg">
                  <PieChartIcon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-primary">Inventory Distribution</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Products vs Materials stock</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stockComparison}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => 
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {stockComparison.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} stroke="#fff" strokeWidth={3} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '2px solid #d4af37',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Material Stock Levels */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card className="border-2 border-secondary/20 shadow-xl">
            <CardHeader className="bg-gradient-to-br from-primary/5 to-transparent border-b-2 border-secondary/20">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg">
                  <BarChart3 className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <CardTitle className="text-primary">Material Stock Levels</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Current inventory by material</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {materialStockData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={materialStockData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fill: CHART_COLORS.primary }} />
                    <YAxis tick={{ fill: CHART_COLORS.primary }} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '2px solid #d4af37',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Bar dataKey="stock" radius={[8, 8, 0, 0]}>
                      {materialStockData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={
                            entry.stock < 20 
                              ? CHART_COLORS.danger 
                              : entry.stock < 50 
                              ? CHART_COLORS.warning 
                              : CHART_COLORS.success
                          } 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  <p>No material data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Activity Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card className="border-2 border-secondary/20 shadow-xl">
            <CardHeader className="bg-gradient-to-br from-secondary/10 to-transparent border-b-2 border-secondary/20">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-3 rounded-xl shadow-lg">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-primary">Activity Breakdown</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Transactions by category</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {activityBreakdown.some(item => item.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={activityBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis type="number" tick={{ fill: CHART_COLORS.primary }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: CHART_COLORS.primary }} width={120} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '2px solid #d4af37',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      {activityBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  <p>No activity data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockMaterials.length > 0 && (
        <Card className="border-2 border-red-300 bg-red-50/30 shadow-xl">
          <CardHeader className="bg-gradient-to-br from-red-100 to-transparent border-b-2 border-red-200">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-red-500 to-red-600 p-3 rounded-xl shadow-lg">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-red-700">Low Stock Alerts</CardTitle>
                <p className="text-sm text-red-600 mt-1">Materials requiring immediate attention</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lowStockMaterials.map((material) => (
                <div 
                  key={material.id} 
                  className="bg-white border-2 border-red-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{material.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Current: <span className="font-bold text-red-600">{material.stock} {material.unit}</span>
                      </p>
                    </div>
                    <Badge variant="destructive" className="ml-2">
                      Low
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}