import { useState, useEffect } from 'react';
import { Package, PackageOpen, History, Menu, Loader2, LayoutDashboard, Settings, LogOut, User } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Toaster } from './components/ui/sonner';
import { LoginPage } from './components/LoginPage';
import { DashboardTab } from './components/DashboardTab';
import { FinishedProductsTab } from './components/FinishedProductsTab';
import { RawMaterialsTab } from './components/RawMaterialsTab';
import { ActivityLogTab } from './components/ActivityLogTab';
import { Footer } from './components/Footer';
import { RawMaterial, FinishedProduct, ActivityLog } from './types/inventory';
import { api } from './services/api';
import { toast } from 'sonner';

// CORRECTED: Moved to the top and using the proper ../ path!
import logoImage from '../assets/logo.png'; 

import { motion } from 'motion/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Button } from './components/ui/button';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<FinishedProduct[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load data from Supabase on mount (only if authenticated)
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [materials, products, logs] = await Promise.all([
        api.getRawMaterials(),
        api.getFinishedProducts(),
        api.getActivityLogs(),
      ]);

      // If no data exists, initialize with sample data
      if (materials.length === 0 && products.length === 0 && !isInitialized) {
        await initializeSampleData();
        setIsInitialized(true);
      } else {
        setRawMaterials(materials);
        setFinishedProducts(products);
        setActivityLog(logs);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data from database');
    } finally {
      setIsLoading(false);
    }
  };

  const initializeSampleData = async () => {
    const sampleMaterials: RawMaterial[] = [
      { id: '1', name: 'Chain', stock: 100, unit: 'pcs' },
      { id: '2', name: 'Pendant', stock: 150, unit: 'pcs' },
    ];

    const sampleProduct: FinishedProduct = {
      id: '1',
      name: 'Engraved Photo Memory Necklace',
      stock: 25,
      billOfMaterials: [
        { materialId: '1', quantity: 1 },
        { materialId: '2', quantity: 1 },
      ],
    };

    const sampleLog: ActivityLog = {
      id: '1',
      timestamp: new Date(),
      action: 'PRODUCT_DEDUCTED',
      productName: 'Engraved Photo Memory Necklace',
      quantity: 1,
      affectedMaterials: [
        { materialName: 'Chain', quantity: 1 },
        { materialName: 'Pendant', quantity: 1 },
      ],
    };

    // Save to database
    await Promise.all([
      ...sampleMaterials.map(m => api.addRawMaterial(m)),
      api.addFinishedProduct(sampleProduct),
      api.addActivityLog(sampleLog),
    ]);

    // Update local state
    setRawMaterials(sampleMaterials);
    setFinishedProducts([sampleProduct]);
    setActivityLog([sampleLog]);
  };

  const addRawMaterial = async (material: Omit<RawMaterial, 'id'>) => {
    const newMaterial: RawMaterial = {
      ...material,
      id: Date.now().toString(),
    };

    const success = await api.addRawMaterial(newMaterial);
    if (!success) {
      toast.error('Failed to add material');
      return;
    }

    setRawMaterials([...rawMaterials, newMaterial]);

    // Log the activity
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: 'MATERIAL_ADDED',
      materialName: material.name,
      quantity: material.stock,
    };
    
    await api.addActivityLog(log);
    setActivityLog([log, ...activityLog]);
  };

  const updateRawMaterial = async (id: string, stock: number) => {
    const material = rawMaterials.find((m) => m.id === id);
    if (!material) return;

    const oldStock = material.stock;
    const difference = stock - oldStock;

    const success = await api.updateRawMaterial(id, stock);
    if (!success) {
      toast.error('Failed to update material');
      return;
    }

    setRawMaterials(
      rawMaterials.map((m) => (m.id === id ? { ...m, stock } : m))
    );

    // Log the activity
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: difference > 0 ? 'MATERIAL_ADDED' : 'MATERIAL_DEDUCTED',
      materialName: material.name,
      quantity: Math.abs(difference),
    };
    
    await api.addActivityLog(log);
    setActivityLog([log, ...activityLog]);
  };

  const editRawMaterial = async (id: string, updatedMaterial: Omit<RawMaterial, 'id'>) => {
    const material = rawMaterials.find((m) => m.id === id);
    if (!material) return;

    const oldStock = material.stock;
    const newStock = updatedMaterial.stock;
    const stockDifference = newStock - oldStock;

    const success = await api.updateRawMaterialFull(id, { ...updatedMaterial, id });
    if (!success) {
      toast.error('Failed to update material');
      return;
    }

    setRawMaterials(
      rawMaterials.map((m) =>
        m.id === id ? { ...updatedMaterial, id } : m
      )
    );

    // Log the activity only if stock changed
    if (stockDifference !== 0) {
      const log: ActivityLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        action: stockDifference > 0 ? 'MATERIAL_ADDED' : 'MATERIAL_DEDUCTED',
        materialName: updatedMaterial.name,
        quantity: Math.abs(stockDifference),
      };
      
      await api.addActivityLog(log);
      setActivityLog([log, ...activityLog]);
    }
  };

  const addFinishedProduct = async (product: Omit<FinishedProduct, 'id'>) => {
    const newProduct: FinishedProduct = {
      ...product,
      id: Date.now().toString(),
    };

    const success = await api.addFinishedProduct(newProduct);
    if (!success) {
      toast.error('Failed to add product');
      return;
    }

    setFinishedProducts([...finishedProducts, newProduct]);

    // Log the activity
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: 'PRODUCT_ADDED',
      productName: product.name,
      quantity: product.stock,
    };
    
    await api.addActivityLog(log);
    setActivityLog([log, ...activityLog]);
  };

  const deductFinishedProduct = async (id: string, quantity: number) => {
    const product = finishedProducts.find((p) => p.id === id);
    if (!product || product.stock < quantity) return;

    const newProductStock = product.stock - quantity;

    // Update finished product
    const productSuccess = await api.updateFinishedProduct(id, newProductStock);
    if (!productSuccess) {
      toast.error('Failed to update product');
      return;
    }

    setFinishedProducts(
      finishedProducts.map((p) =>
        p.id === id ? { ...p, stock: newProductStock } : p
      )
    );

    // Deduct raw materials based on bill of materials
    const updatedRawMaterials = [...rawMaterials];
    const affectedMaterials: { materialName: string; quantity: number }[] = [];
    const materialUpdates: { id: string; stock: number }[] = [];

    product.billOfMaterials.forEach((bom) => {
      const materialIndex = updatedRawMaterials.findIndex(
        (m) => m.id === bom.materialId
      );
      if (materialIndex !== -1) {
        const material = updatedRawMaterials[materialIndex];
        const totalDeduction = bom.quantity * quantity;
        const newStock = material.stock - totalDeduction;
        
        updatedRawMaterials[materialIndex] = {
          ...material,
          stock: newStock,
        };
        
        materialUpdates.push({ id: material.id, stock: newStock });
        
        affectedMaterials.push({
          materialName: material.name,
          quantity: totalDeduction,
        });
      }
    });

    // Batch update materials in database
    const materialSuccess = await api.batchUpdateMaterials(materialUpdates);
    if (!materialSuccess) {
      toast.error('Failed to update materials');
      return;
    }

    setRawMaterials(updatedRawMaterials);

    // Log the activity
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: 'PRODUCT_DEDUCTED',
      productName: product.name,
      quantity,
      affectedMaterials,
    };
    
    await api.addActivityLog(log);
    setActivityLog([log, ...activityLog]);
  };

  const addFinishedProductStock = async (id: string, quantity: number) => {
    const product = finishedProducts.find((p) => p.id === id);
    if (!product) return;

    const newStock = product.stock + quantity;

    const success = await api.updateFinishedProduct(id, newStock);
    if (!success) {
      toast.error('Failed to update product');
      return;
    }

    setFinishedProducts(
      finishedProducts.map((p) =>
        p.id === id ? { ...p, stock: newStock } : p
      )
    );

    // Log the activity
    const log: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action: 'PRODUCT_ADDED',
      productName: product.name,
      quantity,
    };
    
    await api.addActivityLog(log);
    setActivityLog([log, ...activityLog]);
  };

  const editFinishedProduct = async (id: string, updatedProduct: Omit<FinishedProduct, 'id'>) => {
    const product = finishedProducts.find((p) => p.id === id);
    if (!product) return;

    const oldStock = product.stock;
    const newStock = updatedProduct.stock;
    const stockDifference = newStock - oldStock;

    const success = await api.updateFinishedProductFull(id, { ...updatedProduct, id });
    if (!success) {
      toast.error('Failed to update product');
      return;
    }

    setFinishedProducts(
      finishedProducts.map((p) =>
        p.id === id ? { ...updatedProduct, id } : p
      )
    );

    // Log the activity only if stock changed
    if (stockDifference !== 0) {
      const log: ActivityLog = {
        id: Date.now().toString(),
        timestamp: new Date(),
        action: stockDifference > 0 ? 'PRODUCT_ADDED' : 'PRODUCT_DEDUCTED',
        productName: updatedProduct.name,
        quantity: Math.abs(stockDifference),
      };
      
      await api.addActivityLog(log);
      setActivityLog([log, ...activityLog]);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setRawMaterials([]);
    setFinishedProducts([]);
    setActivityLog([]);
    setIsSettingsOpen(false);
    toast.success('Logged out successfully');
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-secondary mx-auto mb-4" />
          <p className="text-secondary">Loading inventory data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a2647] relative">
      {/* Background Logo with Low Opacity */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `url(${logoImage})`,
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '40%',
          opacity: 0.08
        }}
      />
      
      <Toaster position="top-right" />
      <header className="bg-primary border-b border-secondary/20 shadow-lg relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logoImage} alt="Mnemosyne Logo" className="w-16 h-16" />
              <div>
                <h1 className="text-3xl font-semibold text-secondary tracking-wide">MNEMOSYNE</h1>
                <p className="text-secondary/80 text-sm mt-0.5 tracking-wider">PHOTO MEMORY JEWELS</p>
              </div>
            </div>

            {/* Account Settings Button */}
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 border-2 border-secondary/30 bg-transparent hover:bg-secondary/10 text-secondary hover:text-secondary transition-all"
                >
                  <Settings className="w-5 h-5" />
                  Account Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-primary">Account Settings</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-6">
                  {/* User Info */}
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-lg border-2 border-secondary/20">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                      <User className="w-8 h-8 text-secondary" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-lg">Mnemosyne Admin</p>
                      <p className="text-sm text-gray-600">mnemosyne@gmail.com</p>
                    </div>
                  </div>

                  {/* Logout Button */}
                  <Button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    <LogOut className="w-5 h-5" />
                    Log Out
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 h-12">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 text-base">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="finished" className="flex items-center gap-2 text-base">
              <Package className="w-4 h-4" />
              Finished Products
            </TabsTrigger>
            <TabsTrigger value="raw" className="flex items-center gap-2 text-base">
              <PackageOpen className="w-4 h-4" />
              Raw Materials
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2 text-base">
              <History className="w-4 h-4" />
              Activity Log
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardTab
              rawMaterials={rawMaterials}
              finishedProducts={finishedProducts}
              activityLog={activityLog}
            />
          </TabsContent>

          <TabsContent value="finished">
            <FinishedProductsTab
              finishedProducts={finishedProducts}
              rawMaterials={rawMaterials}
              onAddProduct={addFinishedProduct}
              onDeductProduct={deductFinishedProduct}
              onAddProductStock={addFinishedProductStock}
              onEditProduct={editFinishedProduct}
            />
          </TabsContent>

          <TabsContent value="raw">
            <RawMaterialsTab
              rawMaterials={rawMaterials}
              onAddMaterial={addRawMaterial}
              onUpdateMaterial={updateRawMaterial}
              onEditMaterial={editRawMaterial}
            />
          </TabsContent>

          <TabsContent value="activity">
            <ActivityLogTab activityLog={activityLog} />
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}