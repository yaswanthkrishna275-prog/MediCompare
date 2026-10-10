import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { SerpApiMedicineProvider } from './src/services/serpapiService.ts';
import { getDemoResultsForQuery } from './src/services/demoCatalog.ts';
import { parseMedicineDetails, computePriceComparisonSummary } from './src/services/medicineMatching.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize SerpApi Provider
const medicineProvider = new SerpApiMedicineProvider(process.env.SERPAPI_API_KEY);

/**
 * Health check & configuration status
 * Confirms whether SERPAPI_API_KEY is present without exposing the key value.
 */
app.get('/api/config-status', (_req: Request, res: Response) => {
  dotenv.config({ override: true });
  const apiKey = process.env.SERPAPI_API_KEY || '';
  const hasKey = apiKey.trim().length > 0;
  const keyPrefix = hasKey && apiKey.length > 6 ? `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 2)}` : undefined;

  res.json({
    hasSerpApiKey: hasKey,
    keyPrefix,
    isDemoAllowed: true,
    provider: 'SerpApi Google Shopping (gl=in, hl=en, google_domain=google.co.in)',
    environment: process.env.NODE_ENV || 'development',
  });
});

/**
 * Medicine Search Endpoint
 * Supports live SerpApi Google Shopping search and explicit demonstration queries.
 */
app.get('/api/search', async (req: Request, res: Response) => {
  dotenv.config({ override: true });
  try {
    const rawQuery = (req.query.q as string) || '';
    const mode = (req.query.mode as string) || 'auto'; // 'auto' | 'live' | 'demo'
    const cleanQuery = rawQuery.trim();

    if (!cleanQuery) {
      res.status(400).json({
        success: false,
        query: '',
        error: 'Please provide a medicine name, brand or strength (e.g., "Paracetamol 500mg").',
        errorCode: 'INVALID_QUERY',
      });
      return;
    }

    if (cleanQuery.length > 100) {
      res.status(400).json({
        success: false,
        query: cleanQuery,
        error: 'Search query is too long. Please limit to 100 characters.',
        errorCode: 'INVALID_QUERY',
      });
      return;
    }

    // Explicit demonstration mode
    if (mode === 'demo') {
      const demoData = getDemoResultsForQuery(cleanQuery);
      const parsed = parseMedicineDetails(cleanQuery);
      if (demoData) {
        const summary = computePriceComparisonSummary(
          cleanQuery,
          parsed,
          demoData.offers,
          false,
          'Demonstration Catalog (Pre-recorded)'
        );
        res.json({
          success: true,
          query: cleanQuery,
          summary,
          offers: demoData.offers,
          isLiveResult: false,
          searchTimestamp: new Date().toISOString(),
          notice: 'Viewing demonstration sample catalog for testing and evaluation purposes.',
        });
        return;
      }
    }

    // Re-instantiate provider with current env variable in case it was set dynamically
    const currentProvider = new SerpApiMedicineProvider(process.env.SERPAPI_API_KEY);
    const result = await currentProvider.searchMedicines({
      query: cleanQuery,
      allowDemoFallback: mode !== 'live',
    });

    res.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error occurred during search';
    res.status(500).json({
      success: false,
      error: message,
      errorCode: 'INTERNAL_ERROR',
    });
  }
});

/**
 * Test SerpApi connection endpoint
 */
app.post('/api/test-serpapi', async (_req: Request, res: Response) => {
  dotenv.config({ override: true });
  const apiKey = process.env.SERPAPI_API_KEY || '';
  if (!apiKey.trim()) {
    res.status(400).json({
      success: false,
      message: 'SERPAPI_API_KEY is not defined in the server environment.',
      hasKey: false,
    });
    return;
  }

  try {
    const startTime = Date.now();
    const testUrl = `https://serpapi.com/search?engine=google_shopping&q=paracetamol+500mg&gl=in&hl=en&num=3&api_key=${apiKey}`;
    const testRes = await fetch(testUrl);
    const duration = Date.now() - startTime;

    if (!testRes.ok) {
      const body = await testRes.text();
      res.status(testRes.status).json({
        success: false,
        status: testRes.status,
        message: `SerpApi test failed with HTTP ${testRes.status}`,
        details: body,
      });
      return;
    }

    const data = await testRes.json();
    const itemsCount = data.shopping_results?.length || 0;

    res.json({
      success: true,
      message: 'SerpApi connection verified successfully!',
      resultsFound: itemsCount,
      responseTimeMs: duration,
      searchMetadata: data.search_metadata,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Connection failed';
    res.status(500).json({
      success: false,
      message: `Failed to connect to SerpApi: ${msg}`,
    });
  }
});

// Setup Vite or static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`[MediCompare Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
