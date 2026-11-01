"use client";

import { useEffect, useState } from "react";

type Gap = {
  id: string;
  category: string;
  description: string;
  evidence: string;
  confidence: string;
  status: string;
  createdAt: string;
};

export default function Home() {
  const [gaps, setGaps] = useState<Gap[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedGap, setSelectedGap] = useState<Gap | null>(null);
  const [proposalText, setProposalText] = useState("");
  const [message, setMessage] = useState("");

  async function loadGaps() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`/api/gaps?${params.toString()}`);
      const data = await res.json();
      setGaps(data.gaps || []);
    } catch {
      setMessage("Could not load gaps. Database may not be connected yet.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGaps();
  }, [categoryFilter, statusFilter]);

  async function runIngestion() {
    setMessage("Running Census CBP ingestion...");
    const res = await fetch("/api/ingest", { method: "POST" });
    const data = await res.json();
    setMessage(data.error || `Ingested ${data.ingested || 0} records.`);
  }

  async function runAnalysis() {
    setMessage("Running gap analysis...");
    const res = await fetch("/api/gaps", { method: "POST" });
    const data = await res.json();
    setMessage(data.error || data.message || `Created ${data.gapsCreated || 0} gaps.`);
    loadGaps();
  }

  function draftProposal(gap: Gap) {
    setSelectedGap(gap);
    setProposalText(
      `Proposal draft for: ${gap.description}\n\nEvidence: ${gap.evidence}\n\n[Full Proposal Writer agent output will appear here after connection.]`
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={runIngestion}
          className="px-4 py-2 bg-[#005ea2] text-white text-sm rounded hover:bg-[#004a82]"
        >
          Ingest Census CBP
        </button>
        <button
          onClick={runAnalysis}
          className="px-4 py-2 bg-[#1b1b1b] text-white text-sm rounded hover:bg-black"
        >
          Run Gap Analysis
        </button>
        <button
          onClick={loadGaps}
          className="px-4 py-2 border border-gray-400 text-sm rounded"
        >
          Refresh
        </button>
      </div>

      {message && (
        <p className="mb-4 text-sm text-gray-700 border-l-4 border-[#005ea2] pl-3">{message}</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <input
          placeholder="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-gray-400 px-3 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-400 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="researching">Researching</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <h2 className="text-xl font-semibold mb-3">Gaps</h2>

      {loading ? (
        <p className="text-gray-600">Loading...</p>
      ) : gaps.length === 0 ? (
        <p className="text-gray-600 border border-gray-300 p-4">
          No gaps yet. Run ingestion, then gap analysis. The table will remain empty until the first successful run.
        </p>
      ) : (
        <div className="border border-gray-300 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f0f0f0]">
              <tr>
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 font-medium">Description</th>
                <th className="px-3 py-2 font-medium">Confidence</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {gaps.map((gap) => (
                <tr key={gap.id} className="border-t border-gray-200">
                  <td className="px-3 py-2">{gap.category}</td>
                  <td className="px-3 py-2">{gap.description}</td>
                  <td className="px-3 py-2">{gap.confidence}</td>
                  <td className="px-3 py-2">{gap.status}</td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => draftProposal(gap)}
                      className="text-[#005ea2] underline text-xs"
                    >
                      Draft proposal
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedGap && (
        <div className="mt-8 border border-gray-300 p-4">
          <h3 className="font-semibold mb-2">Proposal Draft</h3>
          <p className="text-sm text-gray-600 mb-2">Gap: {selectedGap.description}</p>
          <textarea
            value={proposalText}
            onChange={(e) => setProposalText(e.target.value)}
            rows={8}
            className="w-full border border-gray-400 p-2 text-sm font-mono"
          />
          <p className="text-xs text-gray-500 mt-2">
            This is a starter draft. Connect the Proposal Writer agent for full generation.
          </p>
        </div>
      )}
    </div>
  );
}
