export type MatchConfidence = 'exact' | 'close' | 'variant' | 'uncertain';

export interface ParsedMedicineDetails {
  activeIngredient?: string;
  strength?: string;
  dosageForm?: string; // Tablet, Capsule, Syrup, Drops, Suspension, Ointment, Injection
  packSizeCount?: number;
  packSizeUnit?: string; // tablets, capsules, ml, gm, strips
  packSizeRaw?: string;
}

export interface MedicineOffer {
  id: string;
  title: string;
  brand?: string;
  extractedDetails: ParsedMedicineDetails;
  seller: string;
  price: number;
  currency: string;
  formattedPrice: string;
  unitPrice?: {
    pricePerUnit: number;
    unitName: string;
  };
  productLink: string;
  imageUrl?: string;
  deliveryInfo?: string;
  rating?: number;
  reviewsCount?: number;
  matchConfidence: MatchConfidence;
  matchNotes: string[];
  isComparable: boolean;
  sourceLabel: string;
}

export interface PriceComparisonSummary {
  searchedQuery: string;
  parsedQuery: ParsedMedicineDetails;
  totalResults: number;
  comparableCount: number;
  lowestPriceOffer?: MedicineOffer;
  highestPriceOffer?: MedicineOffer;
  potentialSavingsAmount?: number;
  potentialSavingsPercentage?: number;
  averageComparablePrice?: number;
  uniqueSellersCount: number;
  sellersList: string[];
  searchTimestamp: string;
  isLiveResult: boolean;
  dataSourceLabel: string;
  comparisonPackBasis?: string;
}

export interface SearchApiResponse {
  success: boolean;
  query: string;
  summary: PriceComparisonSummary;
  offers: MedicineOffer[];
  isLiveResult: boolean;
  searchTimestamp: string;
  error?: string;
  errorCode?: 'MISSING_API_KEY' | 'RATE_LIMITED' | 'NETWORK_ERROR' | 'NO_RESULTS' | 'INVALID_QUERY';
  notice?: string;
}

export interface ApiConfigStatus {
  hasSerpApiKey: boolean;
  keyPrefix?: string;
  isDemoAllowed: boolean;
  provider: string;
}
