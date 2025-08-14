import { YazioClient } from './yazio-client.ts';

export { YazioClient } from './yazio-client.ts';
export type { 
  YazioConfig, 
  SearchParams, 
  SearchResponse, 
  Product,
  ProductDetails,
  ConsumedProduct,
  ConsumedItemsRequest,
  ConsumedItemsResponse,
  ApiError 
} from './types.ts';
const YAZIO_TOKEN = process.env.YAZIO_TOKEN || '';

// Example usage
if (import.meta.main) {
  const client = new YazioClient({
    bearerToken: YAZIO_TOKEN
  });

  try {
    const results = await client.searchFoodSimple('Banana');
    console.log('Search results:', JSON.stringify(results, null, 2));
  } catch (error) {
    console.error('Error searching for food:', error);
  }
}