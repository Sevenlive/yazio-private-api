import type { YazioConfig, SearchParams, SearchResponse, ProductDetails, ConsumedItemsRequest, ConsumedItemsResponse, ApiError } from './types.ts';

export class YazioClient {
  private config: Required<YazioConfig>;

  constructor(config: YazioConfig) {
    this.config = {
      bearerToken: config.bearerToken,
      userAgent: config.userAgent || 'YAZIO/12.45.0 (com.yazio.android; build:411052640; Android 36) Ktor',
      baseUrl: config.baseUrl || 'https://yzapi.yazio.com'
    };
  }

  private buildSearchUrl(params: SearchParams): string {
    const url = new URL(`${this.config.baseUrl}/v18/products/search`);
    
    url.searchParams.set('query', params.query);
    
    if (params.sex) {
      url.searchParams.set('sex', params.sex);
    }
    
    if (params.countries && params.countries.length > 0) {
      url.searchParams.set('countries', params.countries.join(','));
    }
    
    if (params.locales && params.locales.length > 0) {
      url.searchParams.set('locales', params.locales.join(','));
    }
    
    if (params.testGroup) {
      url.searchParams.set('test_group', params.testGroup);
    }

    return url.toString();
  }

  private async makeRequest<T>(url: string, options?: { method?: string; body?: any }): Promise<T> {
    try {
      const response = await fetch(url, {
        method: options?.method || 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.bearerToken}`,
          'User-Agent': this.config.userAgent,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: options?.body ? JSON.stringify(options.body) : undefined
      });

      if (!response.ok) {
        const errorData = await response.text();
        const error: ApiError = {
          message: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          code: errorData
        };
        throw error;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && 'status' in error) {
        throw error;
      }
      
      const apiError: ApiError = {
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        status: 0
      };
      throw apiError;
    }
  }

  async searchFood(params: SearchParams): Promise<SearchResponse> {
    const url = this.buildSearchUrl(params);
    return this.makeRequest<SearchResponse>(url);
  }

  // Convenience method with default parameters
  async searchFoodSimple(query: string): Promise<SearchResponse> {
    return this.searchFood({
      query,
      sex: 'male',
      countries: ['DE', 'US'],
      locales: ['en_US'],
      testGroup: 'expiring_usage_counts'
    });
  }

  async getProductDetails(productId: string): Promise<ProductDetails> {
    const url = `${this.config.baseUrl}/v18/products/${productId}`;
    return this.makeRequest<ProductDetails>(url);
  }

  async addConsumedItems(consumedItems: ConsumedItemsRequest): Promise<ConsumedItemsResponse> {
    const url = `${this.config.baseUrl}/v18/user/consumed-items`;
    return this.makeRequest<ConsumedItemsResponse>(url, {
      method: 'POST',
      body: consumedItems
    });
  }
}