import { useState } from 'react';
import { Plus, Edit2, Check, X, Upload, Pencil, Search, PackagePlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { RawMaterial } from '../types/inventory';
import { toast } from 'sonner';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';

interface RawMaterialsTabProps {
  rawMaterials: RawMaterial[];
  onAddMaterial: (material: Omit<RawMaterial, 'id'>) => void;
  onUpdateMaterial: (id: string, stock: number) => void;
  onEditMaterial?: (id: string, material: Omit<RawMaterial, 'id'>) => void;
}

export function RawMaterialsTab({
  rawMaterials,
  onAddMaterial,
  onUpdateMaterial,
  onEditMaterial,
}: RawMaterialsTabProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [materialName, setMaterialName] = useState('');
  const [initialStock, setInitialStock] = useState('0');
  const [unit, setUnit] = useState('pcs');
  const [materialImageUrl, setMaterialImageUrl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Edit dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);
  const [editMaterialName, setEditMaterialName] = useState('');
  const [editMaterialStock, setEditMaterialStock] = useState('0');
  const [editMaterialUnit, setEditMaterialUnit] = useState('pcs');
  const [editMaterialImageUrl, setEditMaterialImageUrl] = useState('');
  
  // Add stock dialog state
  const [isAddStockDialogOpen, setIsAddStockDialogOpen] = useState(false);
  const [addStockMaterial, setAddStockMaterial] = useState<RawMaterial | null>(null);
  const [stockToAdd, setStockToAdd] = useState('');

  // Filter materials based on search query
  const filteredMaterials = rawMaterials.filter((material) =>
    material.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      setMaterialImageUrl(reader.result as string);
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
      setEditMaterialImageUrl(reader.result as string);
      toast.success('Image uploaded successfully');
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setMaterialImageUrl('');
  };

  const removeEditImage = () => {
    setEditMaterialImageUrl('');
  };

  const handleAddMaterial = () => {
    if (!materialName.trim()) {
      toast.error('Please enter a material name');
      return;
    }

    onAddMaterial({
      name: materialName,
      stock: parseInt(initialStock) || 0,
      unit,
      imageUrl: materialImageUrl,
    });

    toast.success(`Material "${materialName}" added successfully`);
    setMaterialName('');
    setInitialStock('0');
    setUnit('pcs');
    setMaterialImageUrl('');
    setIsAddDialogOpen(false);
  };

  const handleEditMaterial = (material: RawMaterial) => {
    setEditingMaterial(material);
    setEditMaterialName(material.name);
    setEditMaterialStock(material.stock.toString());
    setEditMaterialUnit(material.unit);
    setEditMaterialImageUrl(material.imageUrl || '');
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingMaterial || !onEditMaterial) return;

    if (!editMaterialName.trim()) {
      toast.error('Please enter a material name');
      return;
    }

    onEditMaterial(editingMaterial.id, {
      name: editMaterialName,
      stock: parseInt(editMaterialStock) || 0,
      unit: editMaterialUnit,
      imageUrl: editMaterialImageUrl,
    });

    toast.success(`Material "${editMaterialName}" updated successfully`);
    setIsEditDialogOpen(false);
    setEditingMaterial(null);
  };

  const startEditing = (material: RawMaterial) => {
    setEditingId(material.id);
    setEditStock(material.stock.toString());
  };

  const saveEdit = (id: string) => {
    const newStock = parseInt(editStock);
    if (isNaN(newStock) || newStock < 0) {
      toast.error('Please enter a valid stock number');
      return;
    }

    onUpdateMaterial(id, newStock);
    setEditingId(null);
    toast.success('Stock updated successfully');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditStock('');
  };

  const handleAddStock = (material: RawMaterial) => {
    setAddStockMaterial(material);
    setStockToAdd('');
    setIsAddStockDialogOpen(true);
  };

  const saveAddStock = () => {
    if (!addStockMaterial) return;

    const newStock = parseInt(stockToAdd);
    if (isNaN(newStock) || newStock < 0) {
      toast.error('Please enter a valid stock number');
      return;
    }

    onUpdateMaterial(addStockMaterial.id, addStockMaterial.stock + newStock);
    setAddStockMaterial(null);
    setIsAddStockDialogOpen(false);
    toast.success('Stock added successfully');
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary/95 to-primary/80 rounded-2xl p-8 shadow-xl border border-secondary/20">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-secondary mb-2 tracking-wide">
              Raw Materials
            </h2>
            <p className="text-secondary/80 text-sm tracking-wider">
              Manage your raw material inventory with elegance
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 bg-secondary hover:bg-secondary/90 text-primary px-6 py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all">
                <Plus className="w-5 h-5" />
                Add Material
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-primary">Add New Raw Material</DialogTitle>
                <DialogDescription className="text-sm text-gray-500">
                  Add a new raw material to your inventory.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-5 py-4">
                <div className="space-y-2">
                  <Label htmlFor="material-name" className="text-sm font-semibold text-gray-700">Material Name</Label>
                  <Input
                    id="material-name"
                    value={materialName}
                    onChange={(e) => setMaterialName(e.target.value)}
                    placeholder="e.g., Chain, Pendant, Clasp"
                    className="border-gray-300 focus:border-secondary focus:ring-secondary"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="material-image">Material Image</Label>
                  
                  {!materialImageUrl ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-secondary/50 transition-colors">
                      <label
                        htmlFor="material-image-upload"
                        className="cursor-pointer flex flex-col items-center gap-3"
                      >
                        <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-16 h-16 rounded-full flex items-center justify-center">
                          <Upload className="w-8 h-8 text-primary" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-700">
                            Click to upload material image
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG up to 5MB
                          </p>
                        </div>
                      </label>
                      <input
                        id="material-image-upload"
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
                          src={materialImageUrl}
                          alt="Material preview"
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
                  <Label htmlFor="unit" className="text-sm font-semibold text-gray-700">Unit</Label>
                  <select
                    id="unit"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                  >
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="g">Grams (g)</option>
                    <option value="m">Meters (m)</option>
                    <option value="cm">Centimeters (cm)</option>
                    <option value="l">Liters (l)</option>
                    <option value="ml">Milliliters (ml)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="initial-stock-raw" className="text-sm font-semibold text-gray-700">Initial Stock</Label>
                  <Input
                    id="initial-stock-raw"
                    type="number"
                    min="0"
                    value={initialStock}
                    onChange={(e) => setInitialStock(e.target.value)}
                    className="border-gray-300 focus:border-secondary focus:ring-secondary"
                  />
                </div>

                <Button 
                  onClick={handleAddMaterial} 
                  className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md"
                >
                  Add Material
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Material Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-primary">Edit Raw Material</DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Update the details of this raw material.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-material-name" className="text-sm font-semibold text-gray-700">Material Name</Label>
              <Input
                id="edit-material-name"
                value={editMaterialName}
                onChange={(e) => setEditMaterialName(e.target.value)}
                placeholder="e.g., Chain, Pendant, Clasp"
                className="border-gray-300 focus:border-secondary focus:ring-secondary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-material-image">Material Image</Label>
              
              {!editMaterialImageUrl ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-secondary/50 transition-colors">
                  <label
                    htmlFor="edit-material-image-upload"
                    className="cursor-pointer flex flex-col items-center gap-3"
                  >
                    <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-16 h-16 rounded-full flex items-center justify-center">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700">
                        Click to upload material image
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        PNG, JPG up to 5MB
                      </p>
                    </div>
                  </label>
                  <input
                    id="edit-material-image-upload"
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
                      src={editMaterialImageUrl}
                      alt="Material preview"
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
              <Label htmlFor="edit-unit" className="text-sm font-semibold text-gray-700">Unit</Label>
              <select
                id="edit-unit"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                value={editMaterialUnit}
                onChange={(e) => setEditMaterialUnit(e.target.value)}
              >
                <option value="pcs">Pieces (pcs)</option>
                <option value="kg">Kilograms (kg)</option>
                <option value="g">Grams (g)</option>
                <option value="m">Meters (m)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="l">Liters (l)</option>
                <option value="ml">Milliliters (ml)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-material-stock" className="text-sm font-semibold text-gray-700">Stock</Label>
              <Input
                id="edit-material-stock"
                type="number"
                min="0"
                value={editMaterialStock}
                onChange={(e) => setEditMaterialStock(e.target.value)}
                className="border-gray-300 focus:border-secondary focus:ring-secondary"
              />
            </div>

            <Button 
              onClick={handleSaveEdit} 
              className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Stock Dialog */}
      <Dialog open={isAddStockDialogOpen} onOpenChange={setIsAddStockDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-primary">Add Stock</DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              Increase the stock for this raw material.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Material Name</Label>
              <div className="px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700">
                {addStockMaterial?.name || ''}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Current Stock</Label>
              <div className="px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700">
                {addStockMaterial?.stock || 0} {addStockMaterial?.unit || 'pcs'}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock-to-add" className="text-sm font-semibold text-gray-700">
                Quantity to Add ({addStockMaterial?.unit || 'pcs'})
              </Label>
              <Input
                id="stock-to-add"
                type="number"
                min="0"
                value={stockToAdd}
                onChange={(e) => setStockToAdd(e.target.value)}
                placeholder="Enter quantity to add"
                className="border-gray-300 focus:border-secondary focus:ring-secondary"
                autoFocus
              />
            </div>

            {stockToAdd && parseInt(stockToAdd) > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-gradient-to-br from-green-50 to-green-100/50 border-2 border-green-200 rounded-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">New Total Stock:</span>
                  <Badge className="px-3 py-1 text-base font-bold bg-gradient-to-r from-green-500 to-green-600 text-white border-green-600/30">
                    {(addStockMaterial?.stock || 0) + parseInt(stockToAdd)} {addStockMaterial?.unit || 'pcs'}
                  </Badge>
                </div>
              </motion.div>
            )}

            <Button 
              onClick={saveAddStock} 
              className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md"
            >
              Confirm Add Stock
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="relative max-w-md">
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full p-2">
            <Search className="w-5 h-5 text-primary" />
          </div>
          <Input
            type="text"
            placeholder="Search raw materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-14 pr-12 py-6 text-base border-2 border-secondary/20 focus:border-secondary focus:ring-2 focus:ring-secondary/20 rounded-xl shadow-md hover:shadow-lg transition-all bg-white/95 backdrop-blur-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        {searchQuery && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-gray-600 mt-2 ml-1"
          >
            Found {filteredMaterials.length} material{filteredMaterials.length !== 1 ? 's' : ''}
          </motion.p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredMaterials.map((material, index) => (
          <motion.div
            key={material.id}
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
                onClick={() => handleEditMaterial(material)}
                className="absolute top-3 right-3 z-10 w-8 h-8 p-0 rounded-full bg-white/80 hover:bg-secondary/20 border border-secondary/20 shadow-md hover:shadow-lg transition-all"
              >
                <Pencil className="w-4 h-4 text-primary" />
              </Button>
              
              <CardHeader className="pb-3 bg-gradient-to-br from-primary/5 to-transparent">
                <div className="flex items-start gap-3 pr-8">
                  {material.imageUrl && (
                    <div className="flex-shrink-0">
                      <ImageWithFallback
                        src={material.imageUrl}
                        alt={material.name}
                        className="w-16 h-16 rounded-lg object-cover border-2 border-secondary/30 shadow-md"
                      />
                    </div>
                  )}
                  <CardTitle className="text-lg flex-1 text-primary">{material.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Current Stock:</span>
                  <Badge
                    variant={material.stock > 20 ? 'default' : 'destructive'}
                    className={`px-3 py-1 text-sm font-bold shadow-md ${
                      material.stock >= 100 
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white border-green-600/30' 
                        : material.stock > 20
                        ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white border-yellow-600/30'
                        : 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600/30'
                    }`}
                  >
                    {material.stock} {material.unit}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddStock(material)}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-secondary py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <PackagePlus className="w-5 h-5" />
                  Add Stock
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <Card className="border-2 border-dashed border-secondary/30">
          <CardContent className="py-16 text-center">
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              {searchQuery ? (
                <Search className="w-12 h-12 text-primary opacity-60" />
              ) : (
                <Plus className="w-12 h-12 text-primary opacity-60" />
              )}
            </div>
            <p className="text-gray-600 text-lg font-medium">
              {searchQuery ? 'No materials found' : 'No raw materials yet'}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              {searchQuery 
                ? `No materials match "${searchQuery}". Try a different search term.`
                : 'Click "Add Material" to get started'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}