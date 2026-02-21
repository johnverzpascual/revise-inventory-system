import { projectId, publicAnonKey } from '/utils/supabase/info';
import { RawMaterial, FinishedProduct, ActivityLog } from '../types/inventory';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a9dec19d`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// Helper function to fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = 30000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if ((error as Error).name === 'AbortError') {
      throw new Error('Request timeout - please try again');
    }
    throw error;
  }
}

export const api = {
  // Raw Materials
  async getRawMaterials(): Promise<RawMaterial[]> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/raw-materials`, { headers });
      const data = await response.json();
      if (!data.success) {
        console.error('Error fetching raw materials:', data.error);
        return [];
      }
      return data.data || [];
    } catch (error) {
      console.error('Error fetching raw materials:', error);
      return [];
    }
  },

  async addRawMaterial(material: RawMaterial): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/raw-materials`, {
        method: 'POST',
        headers,
        body: JSON.stringify(material),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error adding raw material:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error adding raw material:', error);
      return false;
    }
  },

  async updateRawMaterial(id: string, stock: number): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/raw-materials/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ stock }),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error updating raw material:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error updating raw material:', error);
      return false;
    }
  },

  async updateRawMaterialFull(id: string, material: RawMaterial): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/raw-materials/${id}/full`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(material),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error updating raw material:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error updating raw material:', error);
      return false;
    }
  },

  async batchUpdateMaterials(updates: { id: string; stock: number }[]): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/batch-update-materials`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ updates }),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error in batch update:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error in batch update:', error);
      return false;
    }
  },

  // Finished Products
  async getFinishedProducts(): Promise<FinishedProduct[]> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/finished-products`, { headers });
      const data = await response.json();
      if (!data.success) {
        console.error('Error fetching finished products:', data.error);
        return [];
      }
      return data.data || [];
    } catch (error) {
      console.error('Error fetching finished products:', error);
      return [];
    }
  },

  async addFinishedProduct(product: FinishedProduct): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/finished-products`, {
        method: 'POST',
        headers,
        body: JSON.stringify(product),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error adding finished product:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error adding finished product:', error);
      return false;
    }
  },

  async updateFinishedProduct(id: string, stock: number): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/finished-products/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ stock }),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error updating finished product:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error updating finished product:', error);
      return false;
    }
  },

  async updateFinishedProductFull(id: string, product: FinishedProduct): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/finished-products/${id}/full`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(product),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error updating finished product:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error updating finished product:', error);
      return false;
    }
  },

  // Activity Logs
  async getActivityLogs(): Promise<ActivityLog[]> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/activity-logs`, { headers });
      const data = await response.json();
      if (!data.success) {
        console.error('Error fetching activity logs:', data.error);
        return [];
      }
      // Convert timestamp strings back to Date objects
      return (data.data || []).map((log: any) => ({
        ...log,
        timestamp: new Date(log.timestamp),
      }));
    } catch (error) {
      console.error('Error fetching activity logs:', error);
      return [];
    }
  },

  async addActivityLog(log: ActivityLog): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(`${API_URL}/activity-logs`, {
        method: 'POST',
        headers,
        body: JSON.stringify(log),
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Error adding activity log:', data.error);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error adding activity log:', error);
      return false;
    }
  },
};