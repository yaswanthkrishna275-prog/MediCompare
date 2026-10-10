import React from 'react';
import { AlertTriangle, ShieldCheck, HeartPulse } from 'lucide-react';

export const MedicalDisclaimer: React.FC = () => {
  return (
    <section id="safety-advisory" className="bg-white border-t border-slate-200 py-10 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="max-w-4xl mx-auto">
        <div className="border border-amber-200 bg-amber-50/60 rounded-xl p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-2 text-xs sm:text-sm text-slate-700">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Important Medical Safety & Regulatory Advisory
              </h3>
              <p className="leading-relaxed">
                <strong>MediCompare</strong> is an independent information aggregator. We do not sell pharmaceuticals, provide medical diagnoses, or endorse specific brands or pharmacies.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600 text-xs">
                <li>
                  <strong>No Prescription Substitution:</strong> Never substitute a prescribed brand, active salt, dosage form, or strength without direct consultation and approval from a registered medical practitioner or licensed pharmacist.
                </li>
                <li>
                  <strong>Price & Availability Verification:</strong> Prices listed on Google Shopping are subject to real-time changes by merchants, ongoing promotional discounts, and local delivery charges. Always confirm the final price, batch expiry, and valid prescription requirement on the seller&apos;s checkout page.
                </li>
                <li>
                  <strong>Dosage Form Differences:</strong> Pediatric suspensions, extended-release tablets (ER/SR), and topical gels have vastly different absorption rates. Always check the exact pack specifications before placing an order.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Pharmacy transparency badges */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <HeartPulse className="w-5 h-5 text-teal-600 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Verified Formulations</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Active ingredient & strength parsed to minimize medication mismatches.
            </p>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-teal-600 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Direct Retailer Links</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Connects directly to verified pharmacy listings with transparent links.
            </p>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600 mx-auto mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Rx Compliance</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Schedule H/H1 prescription drugs require valid doctor verification at checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
