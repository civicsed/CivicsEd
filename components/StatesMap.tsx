"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-client";

type CountMap = Record<string, number>;
type DailyResponse = {
  id: string;
  content: string;
  createdAt: string;
  city?: string | null;
  author?: { id: string; name?: string | null; city?: string | null } | null;
};

const STATES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
  "DC",
];

export default function StatesMap() {
  const [counts, setCounts] = useState<CountMap>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [responses, setResponses] = useState<DailyResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  useEffect(() => {
    fetchCounts();
  }, []);

  async function fetchCounts() {
    const res = await fetch("/api/daily/by-state");
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.counts) setCounts(j.counts);
  }

  async function openState(st: string) {
    setSelected(st);
    setLoading(true);
    const res = await fetch(`/api/daily/by-state?state=${st}`);
    const j = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok && j.responses) setResponses(j.responses);
    else setResponses([]);
    // fetch AI summary for the selected state
    setSummary(null);
    setSummaryError(null);
    setSummaryLoading(true);
    try {
      const sres = await fetch(`/api/daily/state-summary?state=${st}`);
      const sj = await sres.json().catch(() => ({}));
      if (sres.ok) {
        const maybeSummary = sj?.ai?.summary || sj?.summary || null;
        if (maybeSummary && typeof maybeSummary === "string")
          setSummary(maybeSummary.trim());
        else if (sj?.error) setSummaryError(String(sj.error));
        else setSummaryError("No summary returned");
      } else {
        setSummaryError(String(sj?.error || "AI summary failed"));
      }
    } catch (e: any) {
      setSummaryError(e?.message ?? String(e));
    } finally {
      setSummaryLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.05 }}
      className="mt-6"
    >
      <h4 className="text-lg font-semibold mb-3">Responses by State</h4>
      <div className="grid grid-cols-6 gap-2 md:grid-cols-12">
        {STATES.map((st, idx) => {
          const c = counts[st] || 0;
          return (
            <motion.button
              key={st}
              onClick={() => openState(st)}
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.03 }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.02 * idx,
                type: "spring",
                stiffness: 220,
                damping: 18,
              }}
              className="rounded-md border bg-black/20 px-2 py-1 text-xs text-green-100/90 hover:bg-green-900/20"
            >
              <div className="font-mono text-sm">{st}</div>
              <div className="text-xs text-green-200">{c}</div>
            </motion.button>
          );
        })}
      </div>

      {selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="mt-4"
        >
          <div className="flex items-center justify-between">
            <h5 className="font-semibold">Responses from {selected}</h5>
            <button
              className="text-sm underline"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>
          <div className="mt-2 space-y-3">
            {loading && (
              <div className="text-sm text-green-100/70">Loading…</div>
            )}
            {summaryLoading && (
              <div className="text-sm text-green-100/70">
                Generating summary…
              </div>
            )}
            {summaryError && <div className="text-sm"></div>}
            {summary && (
              <div>
                <div className="text-xs text-green-200 uppercase tracking-wider mb-1">
                  AI-powered summary
                </div>
                <div className="rounded-md bg-black/20 border border-green-800/40 p-3 text-sm text-green-50">
                  {JSON.parse(summary).response}
                </div>
              </div>
            )}
            {!loading && responses.length === 0 && (
              <div className="text-sm text-green-100/70">
                No responses for {selected}.
              </div>
            )}
            {responses.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 160, damping: 18 }}
                className="rounded border border-green-200/40 bg-black/30 p-3"
              >
                <div className="text-xs text-green-200">
                  {new Date(r.createdAt).toLocaleString()}
                </div>
                <div className="text-sm mt-1 text-green-50">{r.content}</div>
                <div className="text-xs text-green-100/80 mt-2">{r.city}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
