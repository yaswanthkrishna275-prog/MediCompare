import React, { useState } from 'react';
import { ExternalLink, Truck, ShieldCheck, AlertTriangle, Pill } from 'lucide-react';
import { MedicineOffer } from '../services/medicineDataTypes.ts';

interface OfferCardProps {
  offer: MedicineOffer;
  isLowestPrice?: boolean;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer, isLowestPrice }) => {
  const [imageFailed, setImageFailed] = useState(false);

  const getConfidenceBadge = () => {
    switch (offer.matchConfidence) {
      case 'exact':
        return (
          <span className="text-xs font-semibold text-teal-800 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Verified Exact Match
          </span>
        );
      case 'close':
        return (
          <span className="text-xs font-semibold text-amber-800 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Close Match · Verify Spec
          </span>
        );
      case 'variant':
        return (
          <span className="text-xs font-semibold text-indigo-800 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-indigo-600" />
            Variant / Different Strength
          </span>
        );
      default:
        return (
          <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            Unverified Formulation
          </span>
        );
    }
  };

  return (
    <div className={`bg-white rounded-xl border transition-shadow hover:shadow-md flex flex-col justify-between overflow-hidden ${
      isLowestPrice ? 'border-teal-400 ring-1 ring-teal-400' : 'border-slate-200'
    }`}>
      {/* Card Header with optional Lowest Price callout */}
      {isLowestPrice && (
        <div className="bg-teal-50 px-4 py-1.5 border-b border-teal-100 flex items-center justify-between text-xs font-semibold text-teal-800">
          <span>Lowest Verified Offer</span>
          <span>Best Price</span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Top: Image & Essential details */}
        <div className="flex gap-4">
          {/* Thumbnail with styled CSS fallback */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
            {offer.imageUrl && !imageFailed ? (
              <img
                src={offer.imageUrl}
                alt={offer.title}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-2 text-center">
                <Pill className="w-6 h-6 text-teal-600 mb-1" />
                <span className="text-[10px] leading-tight font-medium text-slate-500">
                  {offer.extractedDetails.dosageForm || 'Pharma'}
                </span>
              </div>
            )}
          </div>

          {/* Title and Seller */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider truncate">
                {offer.seller}
              </span>
              {getConfidenceBadge()}
            </div>

            <h3 className="mt-1 text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
              {offer.title}
            </h3>

            {/* Unboxed clinical specs */}
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
              {offer.extractedDetails.strength && (
                <span>Strength: <strong className="font-semibold text-slate-800">{offer.extractedDetails.strength}</strong></span>
              )}
              {offer.extractedDetails.dosageForm && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>Form: <strong className="font-semibold text-slate-800">{offer.extractedDetails.dosageForm}</strong></span>
                </>
              )}
              {offer.extractedDetails.packSizeRaw && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>Pack: <strong className="font-semibold text-slate-800">{offer.extractedDetails.packSizeRaw}</strong></span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Notes and delivery info */}
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          {offer.deliveryInfo && (
            <div className="flex items-center gap-1.5 text-slate-600">
              <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{offer.deliveryInfo}</span>
            </div>
          )}
          {offer.matchNotes.length > 0 && (
            <p className="text-slate-500 italic">
              Note: {offer.matchNotes.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Card Footer with Price & Direct CTA */}
      <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {offer.formattedPrice}
            </span>
          </div>
          {offer.unitPrice && (
            <span className="text-[11px] text-slate-500 block tabular-nums">
              ₹{offer.unitPrice.pricePerUnit.toFixed(2)} / {offer.unitPrice.unitName}
            </span>
          )}
        </div>

        <a
          href={offer.productLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <span>Buy on {offer.seller}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
