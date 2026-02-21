import { useState } from 'react';
import { Plus, Minus, ArrowUp, Package2, Upload, X, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { FinishedProduct, RawMaterial } from '../types/inventory';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { motion } from 'motion/react';

interface FinishedProductsTabProps {
  finishedProducts: FinishedProduct[];
  rawMaterials: RawMaterial[];
  onAddProduct: (product: Omit<FinishedProduct, 'id'>) => void;
  onDeductProduct: (id: string, quantity: number) => void;
  onAddProductStock: (id: string, quantity: number) => void;
  onEditProduct?: (id: string, product: Omit<FinishedProduct, 'id'>) => void;
}

export function FinishedProductsTab({
  finishedProducts,
  rawMaterials,
  onAddProduct,
  onDeductProduct,
  onAddProductStock,
  onEditProduct,
}: FinishedProductsTabProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [productName, setProductName] = useState('');
  const [initialStock, setInitialStock] = useState('0');
  const [productImageUrl, setProductImageUrl] = useState('');
  const [billOfMaterials, setBillOfMaterials] = useState<
    { materialId: string; quantity: number }[]
  >([]);
  const [confirmUseDialogOpen, setConfirmUseDialogOpen] = useState(false);
  const [productToUse, setProductToUse] = useState<FinishedProduct | null>(null);
  
  // Edit state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<FinishedProduct | null>(null);
  const [editProductName, setEditProductName] = useState('');
  const [editProductStock, setEditProductStock] = useState('0');
  const [editProductImageUrl, setEditProductImageUrl] = useState('');
  const [editBillOfMaterials, setEditBillOfMaterials] = useState<
    { materialId: string; quantity: number }[]
  >([]);

  const handleAddProduct = () => {
    if (!productName.trim()) {
      toast.error('Please enter a product name');
      return;
    }

    if (billOfMaterials.length === 0) {
      toast.error('Please add at least one material to the bill of materials');
      return;
    }

    onAddProduct({
      name: productName,
      stock: parseInt(initialStock) || 0,
      billOfMaterials,
      imageUrl: productImageUrl.trim() || undefined,
    });

    toast.success(`Product "${productName}" added successfully`);
    setProductName('');
    setInitialStock('0');
    setProductImageUrl('');
    setBillOfMaterials([]);
    setIsAddDialogOpen(false);
  };

  const addMaterialToBOM = () => {
    if (rawMaterials.length === 0) {
      toast.error('Please add raw materials first');
      return;
    }
    setBillOfMaterials([
      ...billOfMaterials,
      { materialId: rawMaterials[0].id, quantity: 1 },
    ]);
  };

  const updateBOMMaterial = (index: number, materialId: string) => {
    const updated = [...billOfMaterials];
    updated[index].materialId = materialId;
    setBillOfMaterials(updated);
  };

  const updateBOMQuantity = (index: number, quantity: number) => {
    const updated = [...billOfMaterials];
    updated[index].quantity = quantity;
    setBillOfMaterials(updated);
  };

  const removeBOMMaterial = (index: number) => {
    setBillOfMaterials(billOfMaterials.filter((_, i) => i !== index));
  };
  
  const addEditMaterialToBOM = () => {
    if (rawMaterials.length === 0) {
      toast.error('Please add raw materials first');
      return;
    }
    setEditBillOfMaterials([
      ...editBillOfMaterials,
      { materialId: rawMaterials[0].id, quantity: 1 },
    ]);
  };

  const updateEditBOMMaterial = (index: number, materialId: string) => {
    const updated = [...editBillOfMaterials];
    updated[index].materialId = materialId;
    setEditBillOfMaterials(updated);
  };

  const updateEditBOMQuantity = (index: number, quantity: number) => {
    const updated = [...editBillOfMaterials];
    updated[index].quantity = quantity;
    setEditBillOfMaterials(updated);
  };

  const removeEditBOMMaterial = (index: number) => {
    setEditBillOfMaterials(editBillOfMaterials.filter((_, i) => i !== index));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setProductImageUrl(reader.result as string);
      toast.success('Image uploaded successfully');
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };
  
  const handleEditImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setEditProductImageUrl(reader.result as string);
      toast.success('Image uploaded successfully');
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setProductImageUrl('');
  };
  
  const removeEditImage = () => {
    setEditProductImageUrl('');
  };

  const handleUse = (product: FinishedProduct) => {
    setProductToUse(product);
    setConfirmUseDialogOpen(true);
  };

  const handleConfirmUse = () => {
    if (!productToUse) return;

    const qty = 1; // Always use 1 unit

    // Check if there's enough raw materials
    for (const bom of productToUse.billOfMaterials) {
      const material = rawMaterials.find((m) => m.id === bom.materialId);
      if (material && material.stock < bom.quantity * qty) {
        toast.error(`Insufficient stock for ${material.name}`);
        setConfirmUseDialogOpen(false);
        setProductToUse(null);
        return;
      }
    }

    // Deduct materials
    onDeductProduct(productToUse.id, qty);
    
    // Automatically add to inventory
    onAddProductStock(productToUse.id, qty);
    
    toast.success(`Used and added 1 unit of "${productToUse.name}" to inventory`);
    
    setConfirmUseDialogOpen(false);
    setProductToUse(null);
  };

  const handleCancelUse = () => {
    setConfirmUseDialogOpen(false);
    setProductToUse(null);
  };

  const handleAddStock = (product: FinishedProduct) => {
    const quantity = prompt(`How many units of "${product.name}" to add?`);
    if (!quantity || isNaN(parseInt(quantity))) return;

    const qty = parseInt(quantity);
    if (qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    onAddProductStock(product.id, qty);
    toast.success(`Added ${qty} unit(s) of "${product.name}"`);
  };

  const getMaterialName = (materialId: string) => {
    return rawMaterials.find((m) => m.id === materialId)?.name || 'Unknown';
  };

  const handleEditProduct = (product: FinishedProduct) => {
    setEditingProduct(product);
    setEditProductName(product.name);
    setEditProductStock(product.stock.toString());
    setEditProductImageUrl(product.imageUrl || '');
    setEditBillOfMaterials(product.billOfMaterials);
    setIsEditDialogOpen(true);
  };

  const handleSaveEditProduct = () => {
    if (!editingProduct) return;

    if (!editProductName.trim()) {
      toast.error('Please enter a product name');
      return;
    }

    if (editBillOfMaterials.length === 0) {
      toast.error('Please add at least one material to the bill of materials');
      return;
    }

    onEditProduct!(editingProduct.id, {
      name: editProductName,
      stock: parseInt(editProductStock) || 0,
      billOfMaterials: editBillOfMaterials,
      imageUrl: editProductImageUrl.trim() || undefined,
    });

    toast.success(`Product "${editProductName}" updated successfully`);
    setEditProductName('');
    setEditProductStock('0');
    setEditProductImageUrl('');
    setEditBillOfMaterials([]);
    setIsEditDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Section with Background */}
      <div className="bg-gradient-to-r from-primary/95 to-primary/80 rounded-2xl p-8 shadow-xl border border-secondary/20">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-secondary mb-2 tracking-wide">
              Finished Products
            </h2>
            <p className="text-secondary/80 text-sm tracking-wider">
              Manage your finished product inventory with elegance
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-primary px-6 py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all">
                <Plus className="w-5 h-5" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Finished Product</DialogTitle>
                <DialogDescription className="text-sm text-gray-500">
                  Add a new finished product with its bill of materials.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="product-name">Product Name</Label>
                  <Input
                    id="product-name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g., Engraved Photo Memory Necklace"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="initial-stock">Initial Stock</Label>
                  <Input
                    id="initial-stock"
                    type="number"
                    min="0"
                    value={initialStock}
                    onChange={(e) => setInitialStock(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-image">Product Image</Label>
                  
                  {!productImageUrl ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-secondary/50 transition-colors">
                      <label
                        htmlFor="product-image-upload"
                        className="cursor-pointer flex flex-col items-center gap-3"
                      >
                        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-16 h-16 rounded-full flex items-center justify-center">
                          <Upload className="w-8 h-8 text-primary" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-700">
                            Click to upload product image
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG up to 5MB
                          </p>
                        </div>
                      </label>
                      <input
                        id="product-image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="relative border-2 border-secondary/30 rounded-lg p-4 bg-gradient-to-br from-gray-50 to-gray-100/50">
                      <div className="flex items-center gap-4">
                        <img
                          src={productImageUrl}
                          alt="Product preview"
                          className="w-24 h-24 rounded-lg object-cover border-2 border-secondary/20 shadow-md"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-700">Image uploaded</p>
                          <p className="text-xs text-gray-500 mt-1">Preview shown</p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={removeImage}
                          className="flex items-center gap-1"
                        >
                          <X className="w-4 h-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label>Bill of Materials</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addMaterialToBOM}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Material
                    </Button>
                  </div>

                  {billOfMaterials.length === 0 ? (
                    <p className="text-sm text-gray-500 italic py-4 text-center border-2 border-dashed rounded-lg">
                      No materials added yet. Click "Add Material" to start.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {billOfMaterials.map((bom, index) => (
                        <div
                          key={index}
                          className="flex gap-2 items-end border p-3 rounded-lg bg-gray-50"
                        >
                          <div className="flex-1">
                            <Label className="text-xs">Material</Label>
                            <select
                              className="w-full px-3 py-2 border rounded-md bg-white mt-1"
                              value={bom.materialId}
                              onChange={(e) =>
                                updateBOMMaterial(index, e.target.value)
                              }
                            >
                              {rawMaterials.map((material) => (
                                <option key={material.id} value={material.id}>
                                  {material.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="w-32">
                            <Label className="text-xs">Quantity</Label>
                            <Input
                              type="number"
                              min="1"
                              value={bom.quantity}
                              onChange={(e) =>
                                updateBOMQuantity(
                                  index,
                                  parseInt(e.target.value) || 1
                                )
                              }
                              className="mt-1"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeBOMMaterial(index)}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button onClick={handleAddProduct} className="w-full">
                  Add Product
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {finishedProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ scale: 1.03 }}
          >
            <Card 
              className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 border-secondary/10 hover:border-secondary/30 bg-white/95 backdrop-blur-sm relative"
            >
              {/* Edit Button - Top Right */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditProduct(product)}
                className="absolute top-3 right-3 z-10 w-8 h-8 p-0 rounded-full bg-white/80 hover:bg-secondary/20 border border-secondary/20 shadow-md hover:shadow-lg transition-all"
              >
                <Pencil className="w-4 h-4 text-primary" />
              </Button>
              
              <CardHeader className="pb-3 bg-gradient-to-br from-primary/5 to-transparent">
                <div className="flex items-start gap-3 pr-8">
                  {product.imageUrl && (
                    <div className="flex-shrink-0">
                      <ImageWithFallback
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover border-2 border-secondary/30 shadow-md"
                      />
                    </div>
                  )}
                  <CardTitle className="text-lg flex-1 text-primary">{product.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 p-4 rounded-xl border border-gray-200">
                  <p className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                    <Package2 className="w-4 h-4 text-secondary" />
                    Bill of Materials:
                  </p>
                  <ul className="space-y-2">
                    {product.billOfMaterials.map((bom, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-700 flex justify-between items-center bg-white/80 px-3 py-2 rounded-lg border border-gray-200/50"
                      >
                        <span className="font-medium">{getMaterialName(bom.materialId)}</span>
                        <Badge variant="secondary" className="bg-secondary/20 text-primary font-bold">
                          ×{bom.quantity}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleUse(product)}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-secondary py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <Package2 className="w-5 h-5" />
                  Use Product
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {finishedProducts.length === 0 && (
        <Card className="border-2 border-dashed border-gray-300 bg-white/50">
          <CardContent className="py-16 text-center text-gray-500">
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package2 className="w-12 h-12 text-primary/50" />
            </div>
            <p className="text-lg font-medium text-gray-700">No finished products yet</p>
            <p className="text-sm text-gray-500 mt-2">Click "Add Product" to get started with your inventory</p>
          </CardContent>
        </Card>
      )}

      {/* Use Product Confirmation Dialog */}
      <AlertDialog open={confirmUseDialogOpen} onOpenChange={setConfirmUseDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Use Product?</AlertDialogTitle>
            <AlertDialogDescription>
              {productToUse && (
                <>
                  You are about to use 1 unit of "{productToUse.name}". Are you sure?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelUse}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmUse}>
              Use Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Product Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Finished Product</DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Update the details of this finished product.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name</Label>
              <Input
                id="product-name"
                value={editProductName}
                onChange={(e) => setEditProductName(e.target.value)}
                placeholder="e.g., Engraved Photo Memory Necklace"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="initial-stock">Initial Stock</Label>
              <Input
                id="initial-stock"
                type="number"
                min="0"
                value={editProductStock}
                onChange={(e) => setEditProductStock(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-image">Product Image</Label>
              
              {!editProductImageUrl ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-secondary/50 transition-colors">
                  <label
                    htmlFor="product-image-upload"
                    className="cursor-pointer flex flex-col items-center gap-3"
                  >
                    <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-16 h-16 rounded-full flex items-center justify-center">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700">
                        Click to upload product image
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                  </label>
                  <input
                    id="product-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleEditImageUpload}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="relative border-2 border-secondary/30 rounded-lg p-4 bg-gradient-to-br from-gray-50 to-gray-100/50">
                  <div className="flex items-center gap-4">
                    <img
                      src={editProductImageUrl}
                      alt="Product preview"
                      className="w-24 h-24 rounded-lg object-cover border-2 border-secondary/20 shadow-md"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">Image uploaded</p>
                      <p className="text-xs text-gray-500 mt-1">Preview shown</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={removeEditImage}
                      className="flex items-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      Remove
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Bill of Materials</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEditMaterialToBOM}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Material
                </Button>
              </div>

              {editBillOfMaterials.length === 0 ? (
                <p className="text-sm text-gray-500 italic py-4 text-center border-2 border-dashed rounded-lg">
                  No materials added yet. Click "Add Material" to start.
                </p>
              ) : (
                <div className="space-y-2">
                  {editBillOfMaterials.map((bom, index) => (
                    <div
                      key={index}
                      className="flex gap-2 items-end border p-3 rounded-lg bg-gray-50"
                    >
                      <div className="flex-1">
                        <Label className="text-xs">Material</Label>
                        <select
                          className="w-full px-3 py-2 border rounded-md bg-white mt-1"
                          value={bom.materialId}
                          onChange={(e) =>
                            updateEditBOMMaterial(index, e.target.value)
                          }
                        >
                          {rawMaterials.map((material) => (
                            <option key={material.id} value={material.id}>
                              {material.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-32">
                        <Label className="text-xs">Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={bom.quantity}
                          onChange={(e) =>
                            updateEditBOMQuantity(
                              index,
                              parseInt(e.target.value) || 1
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeEditBOMMaterial(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleSaveEditProduct} className="w-full">
              Save Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}