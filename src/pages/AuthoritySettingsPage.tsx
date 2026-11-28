import React, { useState } from 'react';
import { CheckCircle2, Sliders } from 'lucide-react';
import { AuthorityLayout } from '../components/AuthorityLayout';

export const AuthoritySettingsPage: React.FC = () => {
  const [autoCluster, setAutoCluster] = useState(true);
  const [similarityThreshold, setSimilarityThreshold] = useState(85);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AuthorityLayout
      title="Console Settings"
      subtitle="Preferences for automated triage and duplicate clustering thresholds"
    >
      <form
        onSubmit={handleSave}
        className="max-w-2xl bg-white rounded-2xl border border-[#E5E2DC] p-6 shadow-physical space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#E5E2DC]">
          <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#C2410C] flex items-center justify-center">
            <Sliders className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1C1917]">Triage & Clustering Preferences</h2>
            <p className="text-xs text-[#57534E]">Municipal console workflow controls</p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-bold text-[#1C1917]">Enable Duplicate Issue Grouping</p>
            <p className="text-xs text-[#57534E]">
              Group related nearby reports while keeping every individual citizen submission intact.
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoCluster}
            onChange={(e) => setAutoCluster(e.target.checked)}
            className="w-5 h-5 accent-[#C2410C] rounded"
          />
        </label>

        <div>
          <div className="flex items-center justify-between text-sm font-bold text-[#1C1917] mb-2">
            <label htmlFor="sim-threshold">Minimum Similarity Threshold</label>
            <span className="tabular-mono text-[#C2410C] font-bold">{similarityThreshold}%</span>
          </div>
          <input
            id="sim-threshold"
            type="range"
            min={70}
            max={98}
            value={similarityThreshold}
            onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
            className="w-full accent-[#C2410C]"
          />
        </div>

        {saved && (
          <div className="rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Console preferences updated.</span>
          </div>
        )}

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#C2410C] text-white text-sm font-bold transition-colors"
        >
          Save Settings
        </button>
      </form>
    </AuthorityLayout>
  );
};
