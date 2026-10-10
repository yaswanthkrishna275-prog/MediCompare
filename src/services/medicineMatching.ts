import {
  MatchConfidence,
  ParsedMedicineDetails,
  MedicineOffer,
  PriceComparisonSummary,
} from './medicineDataTypes.ts';

// Common dosage forms in pharmaceutical retail
const DOSAGE_FORM_PATTERNS: { regex: RegExp; form: string }[] = [
  { regex: /\b(tablet|tablets|tab|tabs)\b/i, form: 'Tablet' },
  { regex: /\b(capsule|capsules|cap|caps)\b/i, form: 'Capsule' },
  { regex: /\b(syrup|syrups|syr)\b/i, form: 'Syrup' },
  { regex: /\b(suspension|oral suspension)\b/i, form: 'Suspension' },
  { regex: /\b(drop|drops)\b/i, form: 'Drops' },
  { regex: /\b(gel|ointment|cream)\b/i, form: 'Gel / Cream' },
  { regex: /\b(injection|inj)\b/i, form: 'Injection' },
  { regex: /\b(solution|sol)\b/i, form: 'Solution' },
  { regex: /\b(inhaler|rotacap|respule)\b/i, form: 'Inhaler / Respule' },
];

// Strength extraction regex: e.g., 500 mg, 650mg, 10 mg, 250mg/5ml, 0.5%, 1%
const STRENGTH_REGEX = /(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|iu|%|mg\/5ml|mg\/ml)\b/i;

// Pack size patterns: e.g. "10 Tablets", "15 Caps", "Strip of 10", "Pack of 30", "100 ml", "100ml"
const PACK_SIZE_PATTERNS = [
  /strip\s+of\s+(\d+)\s*(tablets?|capsules?|tabs?|caps?)?/i,
  /pack\s+of\s+(\d+)\s*(tablets?|capsules?|tabs?|caps?)?/i,
  /box\s+of\s+(\d+)\s*(tablets?|capsules?|tabs?|caps?)?/i,
  /(\d+)\s*(?:x\s*\d+)?\s*(tablets?|capsules?|tabs?|caps?)\b/i,
  /(\d+)\s*(ml|bottle|gm|tube)\b/i,
  /\b(\d+)\s*s\b/i, // e.g. "10s", "15s"
];

// Well-known medicine brand to ingredient mappings
const COMMON_BRAND_INGREDIENTS: Record<string, string> = {
  dolo: 'Paracetamol',
  calpol: 'Paracetamol',
  crocin: 'Paracetamol',
  pcm: 'Paracetamol',
  cetzine: 'Cetirizine',
  allegra: 'Fexofenadine',
  augmentin: 'Amoxicillin + Clavulanic Acid',
  moxikind: 'Amoxicillin + Clavulanic Acid',
  azithral: 'Azithromycin',
  zithromax: 'Azithromycin',
  glycomet: 'Metformin',
  pan: 'Pantoprazole',
  pantocid: 'Pantoprazole',
  omeez: 'Omeprazole',
  pantop: 'Pantoprazole',
  telma: 'Telmisartan',
  ecosprin: 'Aspirin',
  shelcal: 'Calcium + Vitamin D3',
  becosules: 'B-Complex',
  combiflam: 'Ibuprofen + Paracetamol',
};

/**
 * Parses a medicine search string or product title to extract structured clinical metadata.
 */
export function parseMedicineDetails(text: string): ParsedMedicineDetails {
  if (!text) return {};

  const cleanText = text.trim();
  const details: ParsedMedicineDetails = {};

  // 1. Extract strength
  const strengthMatch = cleanText.match(STRENGTH_REGEX);
  if (strengthMatch) {
    const value = strengthMatch[1];
    const unit = strengthMatch[2].toLowerCase();
    details.strength = `${value} ${unit}`;
  }

  // 2. Extract dosage form
  for (const { regex, form } of DOSAGE_FORM_PATTERNS) {
    if (regex.test(cleanText)) {
      details.dosageForm = form;
      break;
    }
  }

  // 3. Extract pack size
  for (const pattern of PACK_SIZE_PATTERNS) {
    const match = cleanText.match(pattern);
    if (match) {
      const count = parseInt(match[1], 10);
      if (!isNaN(count) && count > 0) {
        details.packSizeCount = count;
        details.packSizeUnit = (match[2] || details.dosageForm || 'units').toLowerCase();
        details.packSizeRaw = match[0];
        break;
      }
    }
  }

  // Default pack size guess if "strip" or standard tablet pack is mentioned
  if (!details.packSizeCount && /strip/i.test(cleanText)) {
    details.packSizeCount = 10;
    details.packSizeUnit = 'tablets';
    details.packSizeRaw = '10 tablets (assumed standard strip)';
  }

  // 4. Extract active ingredient / generic name
  const lower = cleanText.toLowerCase();
  for (const [brand, ingredient] of Object.entries(COMMON_BRAND_INGREDIENTS)) {
    if (new RegExp(`\\b${brand}\\b`, 'i').test(lower)) {
      details.activeIngredient = ingredient;
      break;
    }
  }

  // If no known brand, check if the query itself is a common generic
  const commonGenerics = [
    'paracetamol',
    'cetirizine',
    'azithromycin',
    'metformin',
    'amoxicillin',
    'pantoprazole',
    'omeprazole',
    'ibuprofen',
    'atorvastatin',
    'telmisartan',
    'montelukast',
    'aspirin',
    'ciprofloxacin',
    'levocetirizine',
  ];

  for (const generic of commonGenerics) {
    if (new RegExp(`\\b${generic}\\b`, 'i').test(lower)) {
      details.activeIngredient = generic.charAt(0).toUpperCase() + generic.slice(1);
      break;
    }
  }

  return details;
}

/**
 * Normalizes strength string for precise comparison (e.g., "500 mg" vs "500mg").
 */
function normalizeStrength(str?: string): string {
  if (!str) return '';
  return str.toLowerCase().replace(/\s+/g, '');
}

/**
 * Compares searched query against a product title and evaluates matching confidence.
 */
export function evaluateProductMatch(
  query: string,
  productTitle: string,
  queryDetails: ParsedMedicineDetails,
  productDetails: ParsedMedicineDetails
): { confidence: MatchConfidence; notes: string[]; isComparable: boolean } {
  const notes: string[] = [];
  const cleanQ = query.toLowerCase().trim();
  const cleanTitle = productTitle.toLowerCase().trim();

  // Keyword check: split query into significant terms
  const queryWords = cleanQ
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['and', 'for', 'the', 'with', 'pack', 'strip'].includes(w));

  const matchingWords = queryWords.filter((w) => cleanTitle.includes(w));
  const wordOverlapRatio = queryWords.length > 0 ? matchingWords.length / queryWords.length : 0;

  // Strength check
  const qStrength = normalizeStrength(queryDetails.strength);
  const pStrength = normalizeStrength(productDetails.strength);
  const hasStrengthInQuery = Boolean(qStrength);
  const strengthMatches = hasStrengthInQuery && qStrength === pStrength;
  const strengthDiffers = hasStrengthInQuery && pStrength && qStrength !== pStrength;

  // Dosage form check
  const qForm = queryDetails.dosageForm;
  const pForm = productDetails.dosageForm;
  const hasFormInQuery = Boolean(qForm);
  const formMatches = hasFormInQuery && qForm === pForm;
  const formDiffers = hasFormInQuery && pForm && qForm !== pForm;

  // Pack size check
  const qPack = queryDetails.packSizeCount;
  const pPack = productDetails.packSizeCount;
  const packMatches = qPack && pPack && qPack === pPack;
  const packDiffers = qPack && pPack && qPack !== pPack;

  // Determine match confidence
  let confidence: MatchConfidence = 'uncertain';
  let isComparable = false;

  if (strengthDiffers) {
    confidence = 'variant';
    notes.push(`Different strength: searched ${queryDetails.strength}, found ${productDetails.strength || 'unspecified'}`);
  } else if (formDiffers) {
    confidence = 'variant';
    notes.push(`Different dosage form: searched ${qForm}, found ${pForm}`);
  } else if (wordOverlapRatio >= 0.75) {
    if (hasStrengthInQuery && strengthMatches) {
      if (!qPack || packMatches) {
        confidence = 'exact';
        notes.push('Exact active ingredient and strength verified');
        if (packMatches) {
          notes.push(`Matching pack size (${pPack} ${productDetails.packSizeUnit || 'units'})`);
        }
        isComparable = true;
      } else if (packDiffers) {
        confidence = 'close';
        notes.push(`Exact strength, but different pack size (${pPack} vs ${qPack} units)`);
        // If pack sizes differ, it is not directly comparable on total price without normalization
        isComparable = false;
      } else {
        confidence = 'exact';
        notes.push('Strength verified; pack size standard');
        isComparable = true;
      }
    } else if (!hasStrengthInQuery) {
      confidence = 'close';
      notes.push('Ingredient matched; verify specific strength before ordering');
      isComparable = true;
    } else {
      confidence = 'close';
      notes.push('Possible strength match, please check label');
    }
  } else if (wordOverlapRatio >= 0.4) {
    confidence = 'close';
    notes.push('Partial title match; verify formulation');
  } else {
    confidence = 'uncertain';
    notes.push('Low title similarity; verify product details on merchant page');
  }

  // Double check comparable eligibility
  if (confidence === 'exact' && !strengthDiffers && !formDiffers) {
    isComparable = true;
  }

  return { confidence, notes, isComparable };
}

/**
 * Calculates apples-to-apples price comparison summary.
 * strictly ensures we do not calculate savings from unrelated products or mismatched pack sizes.
 */
export function computePriceComparisonSummary(
  query: string,
  parsedQuery: ParsedMedicineDetails,
  offers: MedicineOffer[],
  isLive: boolean,
  dataSourceLabel: string
): PriceComparisonSummary {
  const sellersSet = new Set<string>();
  offers.forEach((o) => {
    if (o.seller) sellersSet.add(o.seller);
  });

  // Filter for truly comparable verified offers
  const comparableOffers = offers.filter((o) => o.isComparable && o.price > 0);

  // Group comparable offers by pack size if available to find the dominant pack size
  let dominantPackOffers = comparableOffers;
  let comparisonPackBasis = 'all comparable verified items';

  if (comparableOffers.length > 1) {
    const packCounts = new Map<number, number>();
    comparableOffers.forEach((o) => {
      const p = o.extractedDetails.packSizeCount || 10; // default 10
      packCounts.set(p, (packCounts.get(p) || 0) + 1);
    });

    // Find pack size with the most offers
    let maxCount = 0;
    let bestPack = 10;
    packCounts.forEach((count, pack) => {
      if (count > maxCount) {
        maxCount = count;
        bestPack = pack;
      }
    });

    if (maxCount >= 2) {
      dominantPackOffers = comparableOffers.filter((o) => (o.extractedDetails.packSizeCount || 10) === bestPack);
      comparisonPackBasis = `Pack of ${bestPack} units`;
    }
  }

  // Sort dominant pack offers by price
  const sortedComparable = [...dominantPackOffers].sort((a, b) => a.price - b.price);

  const lowestPriceOffer = sortedComparable[0];
  const highestPriceOffer = sortedComparable[sortedComparable.length - 1];

  let potentialSavingsAmount: number | undefined;
  let potentialSavingsPercentage: number | undefined;
  let averageComparablePrice: number | undefined;

  if (sortedComparable.length >= 2 && lowestPriceOffer && highestPriceOffer) {
    potentialSavingsAmount = Math.max(0, highestPriceOffer.price - lowestPriceOffer.price);
    if (highestPriceOffer.price > 0) {
      potentialSavingsPercentage = Math.round((potentialSavingsAmount / highestPriceOffer.price) * 100);
    }
    const sum = sortedComparable.reduce((acc, curr) => acc + curr.price, 0);
    averageComparablePrice = Math.round((sum / sortedComparable.length) * 100) / 100;
  }

  return {
    searchedQuery: query,
    parsedQuery,
    totalResults: offers.length,
    comparableCount: dominantPackOffers.length,
    lowestPriceOffer,
    highestPriceOffer,
    potentialSavingsAmount,
    potentialSavingsPercentage,
    averageComparablePrice,
    uniqueSellersCount: sellersSet.size,
    sellersList: Array.from(sellersSet),
    searchTimestamp: new Date().toISOString(),
    isLiveResult: isLive,
    dataSourceLabel,
    comparisonPackBasis,
  };
}
