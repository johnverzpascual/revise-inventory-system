export interface RawMaterial {
  id: string;
  name: string;
  stock: number;
  unit: string;
  imageUrl?: string;
}

export interface BillOfMaterial {
  materialId: string;
  quantity: number;
}

export interface FinishedProduct {
  id: string;
  name: string;
  stock: number;
  billOfMaterials: BillOfMaterial[];
  imageUrl?: string;
}

export type ActivityAction =
  | 'PRODUCT_ADDED'
  | 'PRODUCT_DEDUCTED'
  | 'MATERIAL_ADDED'
  | 'MATERIAL_DEDUCTED';

export interface ActivityLog {
  id: string;
  timestamp: Date;
  action: ActivityAction;
  productName?: string;
  materialName?: string;
  quantity: number;
  affectedMaterials?: {
    materialName: string;
    quantity: number;
  }[];
}