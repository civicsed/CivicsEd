"use client";

import { useEffect, useRef } from "react";

type Initiative = {
  id: string;
  publicId?: string;
  name: string;
  createdAt?: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
  author?: { id?: string; email?: string | null; name?: string | null } | null;
};

export default function InitiativesMap({
  initiatives,
  center,
}: {
  initiatives: Initiative[];
  center?: { lat: number; lng: number } | null;
}) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);

  useEffect(() => {
    let L: any = (globalThis as any).L;

    async function ensureLeaflet() {
      if (!L) {
        // load CSS
        const cssHref = "https://unpkg.com/leaflet@1.9.3/dist/leaflet.css";
        if (!document.querySelector(`link[href='${cssHref}']`)) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = cssHref;
          document.head.appendChild(link);
        }

        // load script
        if (!(globalThis as any).L) {
          await new Promise<void>((resolve, reject) => {
            const s = document.createElement("script");
            s.src = "https://unpkg.com/leaflet@1.9.3/dist/leaflet.js";
            s.onload = () => resolve();
            s.onerror = () => reject(new Error("Failed to load Leaflet"));
            document.body.appendChild(s);
          });
        }
        L = (globalThis as any).L;
      }

      if (!mapRef.current) return;
      if (leafletMapRef.current) {
        // update markers only
        const m = leafletMapRef.current;
        // remove existing marker layer if present
        if ((m as any)._initiativeLayer) {
          (m as any)._initiativeLayer.clearLayers();
        }
        const markerLayer = L.layerGroup();
        for (const it of initiatives) {
          if (it.latitude != null && it.longitude != null) {
            const mk = L.marker([it.latitude, it.longitude]);
            const authorLine = it.author?.email
              ? `<div>Contact: <a href=\"mailto:${escapeHtml(
                  it.author.email
                )}\">${escapeHtml(it.author.email)}</a></div>`
              : "";
            mk.bindPopup(
              `<strong>${escapeHtml(it.name)}</strong><br/>${escapeHtml(
                it.location
              )}<br/><small>${new Date(
                it.createdAt || (it as any).createdAt
              ).toLocaleString()}</small>${authorLine}`
            );
            markerLayer.addLayer(mk);
          }
        }
        markerLayer.addTo(m);
        (m as any)._initiativeLayer = markerLayer;
        return;
      }

      // create the map
      const zoom = center ? 14 : 12;
      const map = L.map(mapRef.current).setView(
        center ? [center.lat, center.lng] : [37.7749, -122.4194],
        zoom
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const markerLayer = L.layerGroup();
      for (const it of initiatives) {
        if (it.latitude != null && it.longitude != null) {
          const mk = L.marker([it.latitude, it.longitude]);
          const authorLine = it.author?.email
            ? `<div>Contact: <a href=\"mailto:${escapeHtml(
                it.author.email
              )}\">${escapeHtml(it.author.email)}</a></div>`
            : "";
          mk.bindPopup(
            `<strong>${escapeHtml(it.name)}</strong><br/>${escapeHtml(
              it.location
            )}<br/><small>${new Date(
              it.createdAt || (it as any).createdAt
            ).toLocaleString()}</small>${authorLine}`
          );
          markerLayer.addLayer(mk);
        }
      }
      markerLayer.addTo(map);
      (map as any)._initiativeLayer = markerLayer;
      leafletMapRef.current = map;
    }

    ensureLeaflet().catch((e) => console.error("Leaflet load error", e));

    return () => {
      try {
        if (leafletMapRef.current) {
          leafletMapRef.current.remove();
          leafletMapRef.current = null;
        }
      } catch (e) {}
    };
  }, [initiatives, center]);

  return (
    <div
      ref={mapRef}
      style={{ width: "100%", height: 400 }}
      className="rounded border"
    />
  );
}

function escapeHtml(s: any) {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;");
}
