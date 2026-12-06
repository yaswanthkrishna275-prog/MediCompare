import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PriceComparisonSummary } from '../services/medicineDataTypes.ts';

interface PriceSummaryCardProps {
  summary: PriceComparisonSummary;
}

export const PriceSummaryCard: React.FC<PriceSummaryCardProps> = ({ summary }) => {
  const {
    lowestPriceOffer,
    highestPriceOffer,
    potentialSavingsAmount,
    potentialSavingsPercentage,
    comparableCount,
    comparisonPackBasis,
  } = summary;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Price Analytics & Formulation Summary
        </h2>
        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
          <span>Query: &ldquo;{summary.searchedQuery}&rdquo;</span>
          <span aria-hidden="true">·</span>
          <span>{summary.totalResults} listings found</span>
          <span aria-hidden="true">·</span>
          <span>{summary.uniqueSellersCount} merchants</span>
        </div>
      </div>

      {/* Main KPI metrics */}
      {comparableCount > 0 && lowestPriceOffer ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
          {/* Lowest Verified Price */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <span className="text-xs font-medium text-slate-600 block">
              Lowest Verified Price
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-teal-700 tabular-nums">
                {lowestPriceOffer.formattedPrice}
              </span>
              {lowestPriceOffer.unitPrice && (
                <span className="text-xs text-slate-500 tabular-nums">
                  (~₹{lowestPriceOffer.unitPrice.pricePerUnit.toFixed(2)} / {lowestPriceOffer.unitPrice.unitName})
                </span>
              )}
            </div>
            <div className="mt-2 text-xs text-slate-700 flex items-center justify-between">
              <span className="font-semibold text-slate-800">
                At {lowestPriceOffer.seller}
              </span>
              <a
                href={lowestPriceOffer.productLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 font-medium"
              >
                <span>View Offer</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Price Range & Spread */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <span className="text-xs font-medium text-slate-600 block">
              Comparable Price Range
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl font-bold text-slate-900 tabular-nums">
                {lowestPriceOffer.formattedPrice}
                {highestPriceOffer && highestPriceOffer.price !== lowestPriceOffer.price && (
                  <> &ndash; {highestPriceOffer.formattedPrice}</>
                )}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Evaluated across {comparableCount} verified offers on basis:{' '}
              <span className="font-medium text-slate-700">{comparisonPackBasis || 'exact dosage match'}</span>
            </p>
          </div>

          {/* Potential Savings */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <span className="text-xs font-medium text-slate-600 block">
              Potential Savings
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              {potentialSavingsAmount !== undefined && potentialSavingsAmount > 0 ? (
                <>
                  <span className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                    ₹{potentialSavingsAmount.toFixed(2)}
                  </span>
                  {potentialSavingsPercentage && (
                    <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                      ({potentialSavingsPercentage}% lower)
                    </span>
                  )}
                </>
              ) : (
                <span className="text-sm font-medium text-slate-600">
                  Prices consistent across retailers
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Calculated only against identical formulations and pack sizes to ensure true apples-to-apples accuracy.
            </p>
          </div>
        </div>
      ) : (
        <div className="py-6 text-center text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            No directly comparable identical formulations found for an automated price difference calculation.
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-lg mx-auto">
            The results include variant strengths or different pack sizes. Individual offers are listed below with their specific dosage forms and unit prices for transparent review.
          </p>
        </div>
      )}

      {/* Price Verification Note */}
      <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
        Prices are subject to retailer updates, shipping costs, and prescription validation.
      </div>
    </div>
  );
};
