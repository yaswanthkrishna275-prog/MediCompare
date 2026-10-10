import React from 'react';
import { ExternalLink, ShieldCheck, AlertTriangle } from 'lucide-react';
import { MedicineOffer } from '../services/medicineDataTypes.ts';

interface ComparisonTableProps {
  offers: MedicineOffer[];
  lowestPriceId?: string;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  offers,
  lowestPriceId,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
              <th className="py-3.5 px-4">Medicine & Formulation</th>
              <th className="py-3.5 px-4">Strength & Pack</th>
              <th className="py-3.5 px-4">Seller / Pharmacy</th>
              <th className="py-3.5 px-4">Match Status</th>
              <th className="py-3.5 px-4">Delivery</th>
              <th className="py-3.5 px-4 text-right">Listed Price</th>
              <th className="py-3.5 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {offers.map((offer) => {
              const isLowest = offer.id === lowestPriceId;
              return (
                <tr
                  key={offer.id}
                  className={`hover:bg-slate-50/75 transition-colors ${
                    isLowest ? 'bg-teal-50/40' : ''
                  }`}
                >
                  {/* Medicine Title & Image */}
                  <td className="py-3 px-4 max-w-xs">
                    <div className="flex items-center gap-3">
                      {offer.imageUrl ? (
                        <img
                          src={offer.imageUrl}
                          alt={offer.title}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain rounded border border-slate-200 bg-white p-0.5 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded border border-slate-200 bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                          Rx
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 block truncate">
                          {offer.title}
                        </span>
                        {offer.brand && (
                          <span className="text-xs text-slate-500 block truncate">
                            {offer.brand}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Strength & Pack */}
                  <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                    <div>
                      <span className="font-semibold">{offer.extractedDetails.strength || 'Standard'}</span>
                      <span className="text-slate-400"> · </span>
                      <span>{offer.extractedDetails.dosageForm || 'Formulation'}</span>
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {offer.extractedDetails.packSizeRaw || '1 Pack'}
                    </div>
                  </td>

                  {/* Seller / Pharmacy */}
                  <td className="py-3 px-4 text-xs font-medium text-slate-800 whitespace-nowrap">
                    {offer.seller}
                  </td>

                  {/* Match Confidence */}
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    {offer.matchConfidence === 'exact' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                        Exact Match
                      </span>
                    )}
                    {offer.matchConfidence === 'close' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Close Match
                      </span>
                    )}
                    {offer.matchConfidence === 'variant' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-indigo-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-indigo-600" />
                        Variant / Dose
                      </span>
                    )}
                    {offer.matchConfidence === 'uncertain' && (
                      <span className="text-slate-500 font-medium">Uncertain</span>
                    )}
                  </td>

                  {/* Delivery */}
                  <td className="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">
                    {offer.deliveryInfo || 'Standard Delivery'}
                  </td>

                  {/* Listed Price & Unit Price */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="text-base font-bold text-slate-900 tabular-nums">
                      {offer.formattedPrice}
                    </div>
                    {offer.unitPrice && (
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        ₹{offer.unitPrice.pricePerUnit.toFixed(2)}/{offer.unitPrice.unitName}
                      </div>
                    )}
                  </td>

                  {/* Action Link */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <a
                      href={offer.productLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:text-white hover:bg-teal-700 border border-teal-200 hover:border-teal-700 rounded-md transition-colors"
                    >
                      <span>Store</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
