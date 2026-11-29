import React, { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { LocateFixed, Search, ExternalLink, ShieldAlert, Info } from "lucide-react";
import { fetchNearbyCentres } from "../api/client";
import { DEMO_COLLECTION_CENTRES } from "../data/demoCentres";
import { CollectionCentre } from "../types";
import "leaflet/dist/leaflet.css";

export const CollectionLocator: React.FC<{ initialWasteType?: string }> = ({ initialWasteType = "e_waste" }) => {
  const [pinOrArea, setPinOrArea] = useState("");
  const [wasteType, setWasteType] = useState(initialWasteType);
  const [center, setCenter] = useState<[number, number]>([17.4483, 78.3915]);
  const [liveCentres, setLiveCentres] = useState<CollectionCentre[]>([]);
  const [hasSearchedLive, setHasSearchedLive] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [portals, setPortals] = useState<{ name: string; url: string }[]>([
    { name: "CPCB E-Waste EPR Portal", url: "https://eprewastecpcb.in/" },
    { name: "CPCB Battery Waste EPR Portal", url: "https://eprbattery.cpcb.gov.in/" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredDemo = useMemo(
    () => DEMO_COLLECTION_CENTRES.filter((c) => wasteType === "all" || c.supported_waste_types.includes(wasteType)),
    [wasteType]
  );
  const displayedCentres = hasSearchedLive && liveCentres.length > 0 ? liveCentres : filteredDemo;

  const runSearch = async (params: { lat?: number; lng?: number; query_location?: string }) => {
    setLoading(true);
    setError(null);
    setHasSearchedLive(true);
    try {
      const data = await fetchNearbyCentres({ ...params, waste_type: wasteType });
      setCenter([data.search_center.lat, data.search_center.lng]);
      setLiveCentres(data.centres || []);
      setNotice(data.verified_notice);
      if (data.official_portals?.length) setPortals(data.official_portals);
    } catch (e: any) {
      setError(e.message || "Live search unavailable. Showing clearly labelled DEMO DATA.");
      setLiveCentres([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is unsupported here. Enter a PIN code or area name instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => runSearch({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("Location permission denied. Search by PIN code or view DEMO DATA below.")
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-forest-900">Nearby Collection Centres</h2>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-100 text-purple-900">
            {hasSearchedLive && liveCentres.length > 0 ? "OpenStreetMap Community Listings" : "Showing DEMO DATA initially"}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleUseGPS}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-semibold"
          >
            <LocateFixed className="w-4 h-4" /> Use My Location
          </button>
          <div className="flex-1 min-w-[220px] flex flex-wrap sm:flex-nowrap gap-2">
            <input
              type="text"
              value={pinOrArea}
              onChange={(e) => setPinOrArea(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && pinOrArea.trim() && runSearch({ query_location: pinOrArea.trim() })}
              placeholder="Enter PIN code (e.g., 500081) or city..."
              className="flex-1 min-w-[160px] border border-gray-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-emerald-500"
            />
            <select
              value={wasteType}
              onChange={(e) => setWasteType(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
            >
              <option value="e_waste">E-Waste</option>
              <option value="battery_waste">Batteries</option>
              <option value="all">All Recyclables</option>
            </select>
            <button
              onClick={() => pinOrArea.trim() && runSearch({ query_location: pinOrArea.trim() })}
              disabled={!pinOrArea.trim() || loading}
              className="px-4 py-2 rounded-xl bg-forest-800 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" /> Search
            </button>
          </div>
        </div>
        {loading && <p className="text-sm text-emerald-700">Searching OpenStreetMap listings...</p>}
        {error && <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">{error}</p>}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>{notice || "Entries marked DEMO DATA are placeholder examples for demonstration only and are NOT verified real facilities. Always confirm authorization on official CPCB portals."}</p>
          </div>
          <div className="flex flex-wrap gap-3 pl-6">
            {portals.map((p) => (
              <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-forest-800 underline">
                {p.name} <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="h-[380px] rounded-3xl overflow-hidden border border-emerald-100 shadow-sm z-0">
          <MapContainer center={center} zoom={hasSearchedLive ? 12 : 5} key={`${center[0]}-${center[1]}-${displayedCentres.length}`} className="h-full w-full">
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {displayedCentres.map((c) => (
              <CircleMarker
                key={c.id}
                center={[c.latitude, c.longitude]}
                radius={10}
                pathOptions={{
                  color: c.verification_status === "demo_data" ? "#6b21a8" : "#d97706",
                  fillColor: c.verification_status === "demo_data" ? "#9333ea" : "#f59e0b",
                  fillOpacity: 0.75,
                }}
              >
                <Popup>
                  <strong>{c.name}</strong><br /><span>{c.verification_label}</span><br /><span>{c.address}</span>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>

        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {hasSearchedLive && liveCentres.length === 0 && !loading && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-900 flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>No matching OpenStreetMap nodes found for this search. Displaying DEMO DATA placeholders below instead of fabricating real locations.</span>
            </div>
          )}
          {displayedCentres.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-forest-900 text-sm">{c.name}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${c.verification_status === "demo_data" ? "bg-purple-100 text-purple-900" : "bg-amber-100 text-amber-800"}`}>
                  {c.verification_label}
                </span>
              </div>
              <p className="text-xs text-gray-600">{c.address}</p>
              <p className="text-xs text-gray-500">Accepts: {c.supported_waste_types.join(", ")} · Contact: {c.contact_phone}</p>
              {c.verification_status !== "demo_data" && (
                <a href={`https://www.openstreetmap.org/directions?to=${c.latitude},${c.longitude}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline pt-1">
                  Get Directions <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
