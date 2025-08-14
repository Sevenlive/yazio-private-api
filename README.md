# Yazio API Wrapper

A TypeScript wrapper for the Yazio API built with Bun.

## Installation

```bash
bun install
```

## Usage

### Basic Usage

```typescript
import { YazioClient } from './src/index.ts';

const client = new YazioClient({
  bearerToken: 'your-bearer-token-here'
});

// Simple search
const results = await client.searchFoodSimple('Banana');
console.log(results);

// Advanced search with custom parameters
const advancedResults = await client.searchFood({
  query: 'Apple',
  sex: 'female',
  countries: ['US', 'CA'],
  locales: ['en_US'],
  testGroup: 'expiring_usage_counts'
});
```

### Configuration Options

```typescript
const client = new YazioClient({
  bearerToken: 'your-token',
  userAgent: 'Custom User Agent', // Optional
  baseUrl: 'https://custom-api-url.com' // Optional
});
```

## API Methods

### `searchFood(params: SearchParams)`

Search for food products with detailed parameters.

**Parameters:**
- `query` (string): Search term
- `sex` (optional): 'male' | 'female'
- `countries` (optional): Array of country codes (e.g., ['DE', 'US'])
- `locales` (optional): Array of locale codes (e.g., ['en_US'])
- `testGroup` (optional): Test group identifier

### `searchFoodSimple(query: string)`

Convenience method for simple food searches with default parameters.

## Web Server

The wrapper can be exposed as a REST API using Bun's built-in server.

### Starting the Server

```bash
# Start the server (default port 3000)
bun run serve

# Or with custom port
PORT=8080 bun run serve

# With custom token
YAZIO_TOKEN=your-token bun run serve
```

### API Endpoints

#### `GET /health`
Health check endpoint
```bash
curl http://localhost:3000/health
```

#### `GET /search/simple?q={query}`
Simple search with default parameters
```bash
curl "http://localhost:3000/search/simple?q=banana"
```

#### `GET /search?q={query}&sex={male|female}&countries={DE,US}&locales={en_US}`
Advanced search with query parameters
```bash
curl "http://localhost:3000/search?q=apple&sex=female&countries=US,CA&locales=en_US"
```

#### `POST /search`
Advanced search with JSON body
```bash
curl -X POST http://localhost:3000/search \
  -H "Content-Type: application/json" \
  -d '{"query": "chicken", "sex": "male", "countries": ["DE", "US"]}'
```

#### `GET /products/{id}`
Get detailed product information by ID
```bash
curl "http://localhost:3000/products/d4101f4e-d3db-4b63-987a-6fa4b9ecf951"
```

#### `POST /user/consumed-items`
Add consumed food items to user diary
```bash
curl -X POST http://localhost:3000/user/consumed-items \
  -H "Content-Type: application/json" \
  -d '{
    "products": [{
      "id": "23dbe845-d38a-4c58-8679-e344f4c8c2ec",
      "date": "2025-08-14 21:08:45",
      "daytime": "breakfast",
      "product_id": "9ce262a2-becf-11e6-89eb-e0071b8a8723",
      "amount": 40.0,
      "serving": "portion",
      "serving_quantity": 1.0
    }],
    "simple_products": [],
    "recipe_portions": []
  }'
```

#### `GET /` or `GET /docs`
API documentation

### Environment Variables

Create a `.env` file (see `.env.example`):
```
PORT=3000
YAZIO_TOKEN=your-yazio-bearer-token-here
```

## Development

```bash
# Run client in development mode
bun dev

# Start web server
bun run serve

# Build the project
bun run build

# Run tests
bun test
```

## Types

The wrapper includes full TypeScript support with interfaces for:
- `YazioConfig`: Client configuration
- `SearchParams`: Search parameters
- `SearchResponse`: API response structure
- `Product`: Food product data
- `ApiError`: Error handling

## Error Handling

The client throws `ApiError` objects with structured error information:

```typescript
try {
  const results = await client.searchFood({ query: 'test' });
} catch (error) {
  console.error(`Error ${error.status}: ${error.message}`);
}
```