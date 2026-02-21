import { useState, useMemo } from 'react';
import { Download, Calendar, Filter, X, Activity, Package, PackageOpen, Plus, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ActivityLog } from '../types/inventory';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarComponent } from './ui/calendar';

interface ActivityLogTabProps {
  activityLog: ActivityLog[];
}

export function ActivityLogTab({ activityLog }: ActivityLogTabProps) {
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  const filteredLog = activityLog.filter((log) => {
    if (!startDate && !endDate) return true;

    const logDate = new Date(log.timestamp);
    logDate.setHours(0, 0, 0, 0);

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return logDate >= start && logDate <= end;
    }

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      return logDate >= start;
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return logDate <= end;
    }

    return true;
  });

  // Split activities: Material stock additions on right, everything else on left
  const { generalActivities, materialStockAdditions } = useMemo(() => {
    const general: ActivityLog[] = [];
    const stockAdditions: ActivityLog[] = [];

    filteredLog.forEach((log) => {
      if (log.action === 'MATERIAL_ADDED' && log.quantity > 0) {
        stockAdditions.push(log);
      } else {
        general.push(log);
      }
    });

    return { generalActivities: general, materialStockAdditions: stockAdditions };
  }, [filteredLog]);

  const clearFilters = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    toast.success('Filters cleared');
  };

  const exportToExcel = () => {
    if (filteredLog.length === 0) {
      toast.error('No data to export');
      return;
    }

    const exportData = filteredLog.map((log) => {
      const baseData: any = {
        Timestamp: format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss'),
        Action: getActionLabel(log.action),
        Quantity: log.quantity,
      };

      if (log.productName) {
        baseData['Product Name'] = log.productName;
      }

      if (log.materialName) {
        baseData['Material Name'] = log.materialName;
      }

      if (log.affectedMaterials && log.affectedMaterials.length > 0) {
        baseData['Affected Materials'] = log.affectedMaterials
          .map((m) => `${m.materialName} (${m.quantity})`)
          .join(', ');
      }

      return baseData;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Activity Log');

    const fileName = `Mnemosyne_Activity_Log_${format(
      new Date(),
      'yyyy-MM-dd_HHmmss'
    )}.xlsx`;

    XLSX.writeFile(workbook, fileName);
    toast.success('Activity log exported successfully');
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'PRODUCT_ADDED':
        return 'Product Added';
      case 'PRODUCT_DEDUCTED':
        return 'Product Used';
      case 'MATERIAL_ADDED':
        return 'Material Added';
      case 'MATERIAL_DEDUCTED':
        return 'Material Deducted';
      default:
        return action;
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'PRODUCT_ADDED':
        return <Plus className="w-4 h-4" />;
      case 'PRODUCT_DEDUCTED':
        return <Minus className="w-4 h-4" />;
      case 'MATERIAL_ADDED':
        return <Plus className="w-4 h-4" />;
      case 'MATERIAL_DEDUCTED':
        return <Minus className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'PRODUCT_ADDED':
      case 'MATERIAL_ADDED':
        return 'bg-gradient-to-br from-green-500 to-green-600';
      case 'PRODUCT_DEDUCTED':
      case 'MATERIAL_DEDUCTED':
        return 'bg-gradient-to-br from-red-500 to-red-600';
      default:
        return 'bg-gradient-to-br from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/95 to-primary/80 rounded-2xl p-8 shadow-xl border border-secondary/20">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-bold text-secondary mb-2 tracking-wide">
              Activity Log
            </h2>
            <p className="text-secondary/80 text-sm tracking-wider">Track all inventory transactions and updates</p>
          </div>
          
          <div className="flex gap-3 flex-wrap items-center">
            {/* Date Filters */}
            <div className="flex gap-2 items-center bg-white/10 backdrop-blur-sm border border-secondary/30 rounded-xl p-2.5">
              <div className="bg-secondary/20 p-1.5 rounded-lg">
                <Filter className="w-3.5 h-3.5 text-secondary" />
              </div>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-secondary/50 hover:border-secondary hover:bg-secondary/10 transition-all bg-white/90 text-primary"
                  >
                    <Calendar className="w-3.5 h-3.5 mr-2" />
                    <span className="text-xs font-medium">
                      {startDate ? format(startDate, 'MMM dd, yyyy') : 'Start Date'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-white" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <span className="text-xs text-secondary/60 font-semibold">→</span>

              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-secondary/50 hover:border-secondary hover:bg-secondary/10 transition-all bg-white/90 text-primary"
                  >
                    <Calendar className="w-3.5 h-3.5 mr-2" />
                    <span className="text-xs font-medium">
                      {endDate ? format(endDate, 'MMM dd, yyyy') : 'End Date'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-white" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              {(startDate || endDate) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="hover:bg-red-500/20 hover:text-white transition-all h-8 px-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Export Button */}
            <Button
              onClick={exportToExcel}
              className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-primary px-6 py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
            >
              <Download className="w-5 h-5" />
              <span>Export</span>
            </Button>
          </div>
        </div>

        {/* Filter Status Banner */}
        {(startDate || endDate) && (
          <div className="mt-4 bg-white/10 backdrop-blur-sm border border-secondary/30 rounded-xl p-3">
            <div className="flex items-center gap-3">
              <div className="bg-secondary/20 p-1.5 rounded-lg">
                <Filter className="w-3.5 h-3.5 text-secondary" />
              </div>
              <span className="text-sm font-semibold text-secondary">
                Showing <span className="text-white">{filteredLog.length}</span> of <span className="text-white">{activityLog.length}</span> records
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT SIDE - Recent Activity */}
        <Card className="border-2 border-primary/20 shadow-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b-2 border-primary/20">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-primary to-primary/80 p-3 rounded-xl shadow-lg">
                <Activity className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <CardTitle className="text-primary text-xl">Recent Activity</CardTitle>
                <p className="text-sm text-gray-600 mt-1">Product transactions & material deductions</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
              {generalActivities.length === 0 ? (
                <div className="py-16 text-center text-gray-400">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">No recent activity</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {generalActivities.map((log) => (
                    <div 
                      key={log.id} 
                      className="p-4 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-all group"
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`${getActionColor(log.action)} p-2.5 rounded-xl shadow-md group-hover:shadow-lg transition-shadow flex-shrink-0`}>
                          {log.action.includes('PRODUCT') ? (
                            <Package className="w-4 h-4 text-white" />
                          ) : (
                            <PackageOpen className="w-4 h-4 text-white" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm">
                              {getActionLabel(log.action)}
                            </h4>
                            <span className="text-xs text-gray-500 whitespace-nowrap">
                              {format(new Date(log.timestamp), 'MMM dd, HH:mm')}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {log.productName && (
                              <p className="text-sm text-gray-700">
                                <span className="font-medium text-primary">Product:</span>{' '}
                                {log.productName}
                              </p>
                            )}
                            {log.materialName && (
                              <p className="text-sm text-gray-700">
                                <span className="font-medium text-primary">Material:</span>{' '}
                                {log.materialName}
                              </p>
                            )}
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-primary">Quantity:</span>
                              <Badge 
                                variant={log.action.includes('ADDED') ? 'default' : 'destructive'}
                                className="text-xs"
                              >
                                {log.action.includes('ADDED') ? '+' : '-'}{log.quantity}
                              </Badge>
                            </div>

                            {log.affectedMaterials && log.affectedMaterials.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-gray-200">
                                <p className="text-xs font-semibold text-primary mb-2">
                                  Affected Materials:
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                  {log.affectedMaterials.map((material, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                                    >
                                      <span className="text-xs font-medium text-gray-700">
                                        {material.materialName}
                                      </span>
                                      <Badge variant="destructive" className="text-xs">
                                        -{material.quantity}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT SIDE - Material Stock Additions */}
        <Card className="border-2 border-secondary/20 shadow-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-secondary/10 via-secondary/5 to-transparent border-b-2 border-secondary/20">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-secondary to-secondary/80 p-3 rounded-xl shadow-lg">
                <PackageOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-primary text-xl">Material Stock Additions</CardTitle>
                <p className="text-sm text-gray-600 mt-1">Raw material inventory replenishments</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
              {materialStockAdditions.length === 0 ? (
                <div className="py-16 text-center text-gray-400">
                  <PackageOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">No stock additions yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {materialStockAdditions.map((log) => (
                    <div 
                      key={log.id} 
                      className="p-4 hover:bg-gradient-to-r hover:from-secondary/5 hover:to-transparent transition-all group"
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className="bg-gradient-to-br from-green-500 to-green-600 p-2.5 rounded-xl shadow-md group-hover:shadow-lg transition-shadow flex-shrink-0">
                          <Plus className="w-4 h-4 text-white" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-gray-900 text-base truncate">
                                {log.materialName}
                              </h4>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {format(new Date(log.timestamp), 'MMM dd, yyyy • HH:mm:ss')}
                              </p>
                            </div>
                          </div>

                          <div className="bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-green-900">
                                Stock Added
                              </span>
                              <div className="flex items-center gap-2">
                                <Plus className="w-4 h-4 text-green-600" />
                                <span className="text-2xl font-bold text-green-600">
                                  {log.quantity}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}