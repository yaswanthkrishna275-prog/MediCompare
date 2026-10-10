import {
  MedicineOffer,
  SearchApiResponse,
  ParsedMedicineDetails,
} from './medicineDataTypes.ts';
import {
  parseMedicineDetails,
  evaluateProductMatch,
  computePriceComparisonSummary,
} from './medicineMatching.ts';
import { getDemoResultsForQuery } from './demoCatalog.ts';

export interface SerpApiRawShoppingItem {
  position?: number;
  title?: string;
  link?: string;
  product_link?: string;
  source?: string;
  merchant?: string;
  price?: string;
  extracted_price?: number;
  old_price?: string;
  thumbnail?: string;
  delivery?: string;
  shipping?: string;
  rating?: number;
  reviews?: number;
  extensions?: string[];
  in_stock?: boolean;
}

export interface SerpApiResponsePayload {
  search_metadata?: {
    id?: string;
    status?: string;
    created_at?: string;
    total_time_taken?: number;
  };
  search_parameters?: {
    engine?: string;
    q?: string;
    google_domain?: string;
    hl?: string;
    gl?: string;
    location?: string;
  };
  shopping_results?: SerpApiRawShoppingItem[];
  error?: string;
}

export interface MedicineSearchOptions {
  query: string;
  allowDemoFallback?: boolean;
}

/**
 * Normalizes raw price string into numeric value and currency symbol.
 */
function parsePrice(rawPrice?: string, extracted?: number): { numericPrice: number; currency: string; formatted: string } {
  if (typeof extracted === 'number' && extracted > 0) {
    const isINR = !rawPrice || rawPrice.includes('₹') || rawPrice.toLowerCase().includes('inr') || rawPrice.toLowerCase().includes('rs');
    return {
      numericPrice: extracted,
      currency: isINR ? 'INR' : 'USD',
      formatted: isINR ? `₹${extracted.toFixed(2)}` : `$${extracted.toFixed(2)}`,
    };
  }

  if (rawPrice) {
    const clean = rawPrice.replace(/[^\d.]/g, '');
    const num = parseFloat(clean);
    if (!isNaN(num) && num > 0) {
      const isINR = rawPrice.includes('₹') || rawPrice.toLowerCase().includes('inr') || rawPrice.toLowerCase().includes('rs');
      return {
        numericPrice: num,
        currency: isINR ? 'INR' : 'USD',
        formatted: isINR ? `₹${num.toFixed(2)}` : `$${num.toFixed(2)}`,
      };
    }
  }

  return { numericPrice: 0, currency: 'INR', formatted: 'Check Seller' };
}

/**
 * Cleans and extracts seller name from SerpApi raw fields.
 */
function extractSeller(item: SerpApiRawShoppingItem): string {
  if (item.source && item.source.trim().length > 0) {
    return item.source.trim();
  }
  if (item.merchant && item.merchant.trim().length > 0) {
    return item.merchant.trim();
  }
  return 'Verified Merchant';
}

/**
 * Abstract Medicine Data Provider interface to allow swapping data providers.
 */
export interface IMedicineDataProvider {
  searchMedicines(options: MedicineSearchOptions): Promise<SearchApiResponse>;
}

export class SerpApiMedicineProvider implements IMedicineDataProvider {
  private apiKey: string;
  private baseUrl: string = 'https://serpapi.com/search';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.SERPAPI_API_KEY || '';
  }

  public hasValidKey(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  public async searchMedicines(options: MedicineSearchOptions): Promise<SearchApiResponse> {
    const { query, allowDemoFallback = true } = options;
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return {
        success: false,
        query: '',
        summary: computePriceComparisonSummary('', {}, [], false, 'None'),
        offers: [],
        isLiveResult: false,
        searchTimestamp: new Date().toISOString(),
        error: 'Please enter a valid medicine name or strength.',
        errorCode: 'INVALID_QUERY',
      };
    }

    const parsedQuery = parseMedicineDetails(cleanQuery);

    // If API key is missing
    if (!this.hasValidKey()) {
      if (allowDemoFallback) {
        const demoData = getDemoResultsForQuery(cleanQuery);
        if (demoData) {
          const offers = demoData.offers;
          const summary = computePriceComparisonSummary(
            cleanQuery,
            parsedQuery,
            offers,
            false,
            'Demonstration Mode (SERPAPI_API_KEY not configured)'
          );

          return {
            success: true,
            query: cleanQuery,
            summary,
            offers,
            isLiveResult: false,
            searchTimestamp: new Date().toISOString(),
            notice:
              'Showing demonstration catalog data because SERPAPI_API_KEY is not configured. Add your free key in AI Studio Secrets or environment settings to fetch real-time Google Shopping prices.',
          };
        }
      }

      return {
        success: false,
        query: cleanQuery,
        summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], false, 'SerpApi'),
        offers: [],
        isLiveResult: false,
        searchTimestamp: new Date().toISOString(),
        error:
          'SERPAPI_API_KEY is not configured in the server environment. Please configure your SerpApi key in Secrets to query live Google Shopping results.',
        errorCode: 'MISSING_API_KEY',
      };
    }

    // Prepare SerpApi request for India
    // engine=google_shopping, gl=in, hl=en, google_domain=google.co.in, location=India
    const params = new URLSearchParams({
      engine: 'google_shopping',
      q: cleanQuery,
      gl: 'in',
      hl: 'en',
      google_domain: 'google.co.in',
      location: 'India',
      api_key: this.apiKey,
    });

    const targetUrl = `${this.baseUrl}?${params.toString()}`;

    try {
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        let parsedError = `SerpApi HTTP error: ${response.status}`;
        try {
          const errJson = JSON.parse(errorText);
          if (errJson.error) parsedError = errJson.error;
        } catch {
          // ignore json parse error
        }

        if (response.status === 429 || parsedError.toLowerCase().includes('rate limit') || parsedError.toLowerCase().includes('searches left')) {
          return {
            success: false,
            query: cleanQuery,
            summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], false, 'SerpApi'),
            offers: [],
            isLiveResult: false,
            searchTimestamp: new Date().toISOString(),
            error: `SerpApi limit reached: ${parsedError}. Please check your account quota.`,
            errorCode: 'RATE_LIMITED',
          };
        }

        return {
          success: false,
          query: cleanQuery,
          summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], false, 'SerpApi'),
          offers: [],
          isLiveResult: false,
          searchTimestamp: new Date().toISOString(),
          error: parsedError,
          errorCode: 'NETWORK_ERROR',
        };
      }

      const payload: SerpApiResponsePayload = await response.json();

      if (payload.error) {
        return {
          success: false,
          query: cleanQuery,
          summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], false, 'SerpApi'),
          offers: [],
          isLiveResult: false,
          searchTimestamp: new Date().toISOString(),
          error: payload.error,
          errorCode: 'NETWORK_ERROR',
        };
      }

      const rawResults = payload.shopping_results || [];

      if (rawResults.length === 0) {
        return {
          success: true,
          query: cleanQuery,
          summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], true, 'Live Google Shopping (India)'),
          offers: [],
          isLiveResult: true,
          searchTimestamp: new Date().toISOString(),
          notice: 'No direct shopping listings found on Google Shopping for this medicine query in India. Try searching by generic active ingredient or brand name.',
          errorCode: 'NO_RESULTS',
        };
      }

      // Transform raw SerpApi items into structured MedicineOffer objects
      const offers: MedicineOffer[] = rawResults.map((item, index) => {
        const title = item.title || 'Pharmaceutical Product';
        const extractedDetails = parseMedicineDetails(title);
        const { numericPrice, currency, formatted } = parsePrice(item.price, item.extracted_price);
        const seller = extractSeller(item);
        const productLink = item.product_link || item.link || `https://www.google.co.in/search?tbm=shop&q=${encodeURIComponent(title)}`;
        const imageUrl = item.thumbnail || undefined;
        const deliveryInfo = item.delivery || item.shipping || undefined;

        // Calculate unit price if pack count is found
        let unitPrice: { pricePerUnit: number; unitName: string } | undefined;
        if (extractedDetails.packSizeCount && numericPrice > 0) {
          unitPrice = {
            pricePerUnit: Math.round((numericPrice / extractedDetails.packSizeCount) * 100) / 100,
            unitName: extractedDetails.packSizeUnit || 'unit',
          };
        }

        const matchEval = evaluateProductMatch(cleanQuery, title, parsedQuery, extractedDetails);

        return {
          id: `serpapi-${index}-${Math.random().toString(36).substring(2, 7)}`,
          title,
          brand: extractedDetails.activeIngredient || undefined,
          extractedDetails,
          seller,
          price: numericPrice,
          currency,
          formattedPrice: formatted,
          unitPrice,
          productLink,
          imageUrl,
          deliveryInfo,
          rating: item.rating,
          reviewsCount: item.reviews,
          matchConfidence: matchEval.confidence,
          matchNotes: matchEval.notes,
          isComparable: matchEval.isComparable,
          sourceLabel: `Google Shopping (India via SerpApi)`,
        };
      });

      const summary = computePriceComparisonSummary(
        cleanQuery,
        parsedQuery,
        offers,
        true,
        'Live Google Shopping (India)'
      );

      return {
        success: true,
        query: cleanQuery,
        summary,
        offers,
        isLiveResult: true,
        searchTimestamp: new Date().toISOString(),
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown communication error';
      return {
        success: false,
        query: cleanQuery,
        summary: computePriceComparisonSummary(cleanQuery, parsedQuery, [], false, 'SerpApi'),
        offers: [],
        isLiveResult: false,
        searchTimestamp: new Date().toISOString(),
        error: `Failed to query SerpApi: ${message}`,
        errorCode: 'NETWORK_ERROR',
      };
    }
  }
}
