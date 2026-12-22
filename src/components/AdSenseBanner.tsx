import React, { useEffect, useRef } from 'react';
import { Crown } from 'lucide-react';

interface AdSenseBannerProps {
  isPro: boolean;
  slotId: string;
  placementLabel: string;
  onUpgradeClick: () => void;
}

/**
 * Non-intrusive responsive Google AdSense slot for the Free tier.
 * Automatically renders nothing when WALLKENO Pro Mode is active.
 *
 * Owner setup:
 * 1) Uncomment the AdSense <script> tag inside /index.html with your ca-pub-XXXXXXXXXXXXXXXX ID.
 * 2) Replace ADSENSE_CLIENT_ID below with your ca-pub-XXXXXXXXXXXXXXXX ID.
 * 3) Replace slotId values passed from HomeDashboard / QuizEngine with your real ad unit slot IDs.
 */
const ADSENSE_CLIENT_ID = 'ca-pub-XXXXXXXXXXXXXXXX';

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  isPro,
  slotId,
  placementLabel,
  onUpgradeClick,
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const configured = !ADSENSE_CLIENT_ID.includes('XXXX');

  useEffect(() => {
    if (isPro || !configured) return;
    try {
      const win = window as unknown as { adsbygoogle?: unknown[] };
      win.adsbygoogle = win.adsbygoogle || [];
      win.adsbygoogle.push({});
    } catch {
      // AdSense script blocked or unavailable in local preview
    }
  }, [isPro, configured]);

  // Hide all ads cleanly when WALLKENO Pro Mode is active
  if (isPro) return null;

  return (
    <aside
      aria-label="Sponsored advertisement"
      className="w-full rounded-2xl border border-white/[0.08] bg-[#0F172A]/65 p-3 sm:p-3.5"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Ad · {placementLabel}
        </span>
        <button
          type="button"
          onClick={onUpgradeClick}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300/90 hover:text-amber-200 cursor-pointer"
        >
          <Crown className="w-3 h-3" />
          Go Ad-Free
        </button>
      </div>

      {/* <!-- Google AdSense Slot --> */}
      {configured ? (
        <ins
          ref={insRef}
          className="adsbygoogle block w-full overflow-hidden rounded-xl"
          style={{ display: 'block', minHeight: '64px' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div
          data-adsense-slot={slotId}
          data-ad-client={ADSENSE_CLIENT_ID}
          className="min-h-[68px] w-full rounded-xl border border-dashed border-[#3B82F6]/25 bg-[#0B1020]/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left"
        >
          <div>
            <p className="text-xs font-semibold text-slate-300">
              Responsive Google AdSense Banner Slot
            </p>
            <p className="text-[11px] font-mono text-slate-500">
              &lt;!-- Google AdSense Slot ({slotId}) · paste ca-pub-... ID --&gt;
            </p>
          </div>
          <span className="text-[11px] text-[#93C5FD] font-medium whitespace-nowrap">
            Free Tier
          </span>
        </div>
      )}
    </aside>
  );
};
