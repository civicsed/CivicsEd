"use client";

import { useState } from "react";

export default function CreateInitiativeForm({
  onCreated,
}: {
  onCreated?: (initiative: any) => void;
}) {
  const [name, setName] = useState("");
  // optional event date for listing (ISO string via datetime-local)
  const [date, setDate] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  // contact email removed: use authenticated user's email as creator contact
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addressResults, setAddressResults] = useState<any[] | null>(null);
  const [validating, setValidating] = useState(false);

  // Query Nominatim for address suggestions and allow picking one.
  async function validateAddress() {
    setError(null);
    setAddressResults(null);
    if (!location || location.trim().length < 3)
      return setError("Please enter a street address to validate");
    setValidating(true);
    try {
      const q = encodeURIComponent(location.trim());
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${q}&format=json&addressdetails=1&limit=5`,
        {
          headers: {
            "User-Agent": "civicsed-get-involved/1.0 (+https://example.com)",
          },
        }
      );
      if (!res.ok) {
        setError("Address lookup failed");
        return;
      }
      const arr = await res.json();
      if (!Array.isArray(arr) || arr.length === 0) {
        setError("No matching addresses found");
        return;
      }

      // Filter to US addresses and present to user. If none in US, show a warning but still show results.
      const us = arr.filter(
        (a: any) => (a?.address?.country_code || "").toLowerCase() === "us"
      );
      setAddressResults(us.length ? us : arr);
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setValidating(false);
    }
  }

  function pickAddress(a: any) {
    if (!a) return;
    setLocation(a.display_name || "");
    setAddressResults(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name || !location) return setError("Please fill name and location");
    setLoading(true);
    try {
      const res = await fetch("/api/get-involved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          date,
          location,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (res.status === 401)
          setError("You must be signed in to create a listing");
        else setError(json?.error || `Request failed (${res.status})`);
      } else {
        setName("");
        setDate(undefined);
        setLocation("");
        setDescription("");
        onCreated?.(json?.initiative);
      }
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <div className="mb-1 text-sm text-red-400">{error}</div>}

      <div className="space-y-2">
        <label className="block text-sm text-gray-300">Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm text-gray-300">Date (optional)</label>
        <input
          type="date"
          value={date ?? ""}
          onChange={(e) => setDate(e.target.value || undefined)}
          className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm text-gray-300">
          Location (address)
        </label>
        <div className="flex gap-2 flex-col sm:flex-row">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex-1 rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
            required
          />
          <button
            type="button"
            onClick={validateAddress}
            disabled={validating}
            className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-4 py-3 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all disabled:opacity-60"
          >
            {validating ? "…" : "Validate"}
          </button>
        </div>
        {addressResults ? (
          <div className="mt-2 rounded-lg border border-green-700/50 bg-[#060903] p-3 space-y-2">
            <div className="text-sm font-medium text-white">
              Select an address
            </div>
            <ul className="space-y-1 max-h-48 overflow-auto">
              {addressResults.map((a: any, i: number) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => pickAddress(a)}
                    className="text-left w-full rounded-md px-3 py-2 hover:bg-[#1a2332] text-gray-200"
                  >
                    {a.display_name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="space-y-2">
        <label className="block text-sm text-gray-300">
          Description (optional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500 min-h-[120px]"
        />
      </div>

      <div className="text-sm text-gray-400">
        Contact: your account email will be used as the contact for this
        listing.
      </div>

      <div className="flex gap-3 justify-end">
        <button
          type="submit"
          className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-5 py-3 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "…" : "Create listing"}
        </button>
      </div>
    </form>
  );
}
