import { YazioClient } from './yazio-client.ts';
import type { SearchParams, ConsumedItemsRequest } from './types.ts';

const PORT = process.env.PORT || 3000;
const YAZIO_TOKEN = process.env.YAZIO_TOKEN || '';

const yazioClient = new YazioClient({
    bearerToken: YAZIO_TOKEN
});

const server = Bun.serve({
    port: PORT,
    async fetch(req) {
        const url = new URL(req.url);

        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        // Handle preflight requests
        if (req.method === 'OPTIONS') {
            return new Response(null, {
                status: 200,
                headers: corsHeaders
            });
        }

        try {
            // Health check endpoint
            if (url.pathname === '/health') {
                return Response.json({
                    status: 'ok',
                    timestamp: new Date().toISOString()
                }, { headers: corsHeaders });
            }

            // Search endpoint - GET /search?q=banana&sex=male&countries=DE,US&locales=en_US
            if (url.pathname === '/search' && req.method === 'GET') {
                const query = url.searchParams.get('q');
                if (!query) {
                    return Response.json(
                        { error: 'Query parameter "q" is required' },
                        { status: 400, headers: corsHeaders }
                    );
                }

                const searchParams: SearchParams = {
                    query,
                    sex: url.searchParams.get('sex') as 'male' | 'female' || undefined,
                    countries: url.searchParams.get('countries')?.split(',') || undefined,
                    locales: url.searchParams.get('locales')?.split(',') || undefined,
                    testGroup: url.searchParams.get('test_group') || undefined
                };

                const results = await yazioClient.searchFood(searchParams);
                return Response.json(results, { headers: corsHeaders });
            }

            // Simple search endpoint - GET /search/simple?q=banana
            if (url.pathname === '/search/simple' && req.method === 'GET') {
                const query = url.searchParams.get('q');
                if (!query) {
                    return Response.json(
                        { error: 'Query parameter "q" is required' },
                        { status: 400, headers: corsHeaders }
                    );
                }

                const results = await yazioClient.searchFoodSimple(query);
                return Response.json(results, { headers: corsHeaders });
            }

            // Advanced search endpoint - POST /search
            if (url.pathname === '/search' && req.method === 'POST') {
                const body = await req.json();

                if (!body.query) {
                    return Response.json(
                        { error: 'Field "query" is required in request body' },
                        { status: 400, headers: corsHeaders }
                    );
                }

                const results = await yazioClient.searchFood(body as SearchParams);
                return Response.json(results, { headers: corsHeaders });
            }

            // Product details endpoint - GET /products/{id}
            if (url.pathname.startsWith('/products/') && req.method === 'GET') {
                const productId = url.pathname.split('/products/')[1];

                if (!productId) {
                    return Response.json(
                        { error: 'Product ID is required' },
                        { status: 400, headers: corsHeaders }
                    );
                }

                const productDetails = await yazioClient.getProductDetails(productId);
                return Response.json(productDetails, { headers: corsHeaders });
            }

            // Add consumed items endpoint - POST /user/consumed-items
            if (url.pathname === '/user/consumed-items' && req.method === 'POST') {
                const body = await req.json();

                if (!body.products && !body.simple_products && !body.recipe_portions) {
                    return Response.json(
                        { error: 'At least one of products, simple_products, or recipe_portions is required' },
                        { status: 400, headers: corsHeaders }
                    );
                }

                const result = await yazioClient.addConsumedItems(body as ConsumedItemsRequest);
                return Response.json(result, { headers: corsHeaders });
            }

            // API documentation endpoint
            if (url.pathname === '/' || url.pathname === '/docs') {
                const docs = {
                    name: 'Yazio API Wrapper',
                    version: '1.0.0',
                    endpoints: {
                        'GET /health': 'Health check',
                        'GET /search?q={query}&sex={male|female}&countries={DE,US}&locales={en_US}': 'Search with query parameters',
                        'GET /search/simple?q={query}': 'Simple search with default parameters',
                        'POST /search': 'Advanced search with JSON body',
                        'GET /products/{id}': 'Get detailed product information by ID',
                        'POST /user/consumed-items': 'Add consumed food items to user diary'
                    },
                    examples: {
                        simple: 'GET /search/simple?q=banana',
                        advanced: 'GET /search?q=apple&sex=female&countries=US,CA&locales=en_US',
                        post: 'POST /search with body: {"query": "chicken", "sex": "male", "countries": ["DE"]}',
                        productDetails: 'GET /products/d4101f4e-d3db-4b63-987a-6fa4b9ecf951',
                        consumedItems: 'POST /user/consumed-items with body: {"products":[{"id":"uuid","date":"2025-08-14 21:08:45","daytime":"breakfast","product_id":"uuid","amount":40.0,"serving":"portion","serving_quantity":1.0}],"simple_products":[],"recipe_portions":[]}'
                    }
                };

                return Response.json(docs, { headers: corsHeaders });
            }

            // 404 for unknown routes
            return Response.json(
                { error: 'Not found' },
                { status: 404, headers: corsHeaders }
            );

        } catch (error) {
            console.error('Server error:', error);

            // Handle API errors
            if (error && typeof error === 'object' && 'status' in error) {
                return Response.json(
                    { error: error.message, code: error.code },
                    { status: error.status as number, headers: corsHeaders }
                );
            }

            // Handle other errors
            return Response.json(
                { error: 'Internal server error' },
                { status: 500, headers: corsHeaders }
            );
        }
    },
});

console.log(`🚀 Yazio API server running on http://localhost:${PORT}`);
console.log(`📖 API documentation: http://localhost:${PORT}/docs`);