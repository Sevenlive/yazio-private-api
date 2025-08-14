export interface YazioConfig {
  bearerToken: string;
  userAgent?: string;
  baseUrl?: string;
}

export interface SearchParams {
  query: string;
  sex?: 'male' | 'female';
  countries?: string[];
  locales?: string[];
  testGroup?: string;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  calories?: number;
  nutrients?: {
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
    sugar?: number;
  };
  servingSize?: {
    amount: number;
    unit: string;
  };
}

export interface ProductDetails extends Product {
  description?: string;
  ingredients?: string[];
  barcode?: string;
  category?: string;
  verified?: boolean;
  nutritionPer100g?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
    sugar?: number;
    sodium?: number;
  };
}

export interface SearchResponse {
  products: Product[];
  totalCount: number;
  hasMore: boolean;
}

export interface ConsumedProduct {
  id: string;
  date: string; // Format: "2025-08-14 21:08:45"
  daytime: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  product_id: string;
  amount: number;
  serving: string;
  serving_quantity: number;
}

export interface ConsumedItemsRequest {
  products: ConsumedProduct[];
  simple_products: any[]; // Keep as any[] since structure not provided
  recipe_portions: any[]; // Keep as any[] since structure not provided
}

export interface ConsumedItemsResponse {
  success: boolean;
  message?: string;
  // Add other response fields as needed based on actual API response
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}