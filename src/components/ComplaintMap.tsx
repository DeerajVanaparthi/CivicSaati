import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Link } from 'react-router-dom';
import { Filter, MapPin, Navigation } from 'lucide-react';
import { getPriorityMeta, useCivic } from '../context/CivicContext';
import { Complaint, ComplaintCategory, ComplaintPriority } from '../types/complaint';
import { PriorityBadge } from './PriorityBadge';
import { StatusBadge } from './StatusBadge';

const CATEGORIES: ('All' | ComplaintCategory)[] = [
  'All',
  'Road Damage',
  'Streetlight Issue',
  'Garbage Collection',
  'Drainage Problem',
  'Water Leakage',
  'General Civic Issue',
];

const PRIORITIES: ('All' | ComplaintPriority)[] = ['All', 'Critical', 'High', 'Normal', 'Low'];

interface ComplaintMapProps {
  heightClass?: string;
}

export const ComplaintMap: React.FC<ComplaintMapProps> = ({ heightClass = 'h-[480px]' }) => {
  const { complaints } = useCivic();
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ComplaintPriority>('All');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(complaints[0] ?? null);
  const [tileOffline, setTileOffline] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      return true;
    });
  }, [complaints, categoryFilter, priorityFilter]);

  useEffect(() => {
    if (!selectedComplaint && complaints.length > 0) {
      setSelectedComplaint(complaints[0]);
    }
  }, [complaints, selectedComplaint]);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [17.415, 78.462],
      zoom: 13,
      scrollWheelZoom: true,
    });

    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });

    tiles.on('tileerror', () => {
      setTileOffline(true);
    });

    tiles.addTo(map);
    const layerGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    filtered.forEach((c) => {
      const { hex } = getPriorityMeta(c.priority);
      const marker = L.circleMarker([c.coordinates.lat, c.coordinates.lng], {
        radius: 10,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: hex,
        fillOpacity: 0.92,
      });

      marker.bindPopup(`
        <div style="min-width:200px">
          <div style="font-size:11px;font-weight:700;color:#C2410C;margin-bottom:4px;">${c.id}</div>
          <div style="font-size:14px;font-weight:700;color:#1C1917;margin-bottom:4px;">${c.category}</div>
          <div style="font-size:12px;color:#57534E;margin-bottom:6px;">${c.location}</div>
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:600;">
            <span>Priority: ${c.priority}</span>
            <span>Status: ${c.status}</span>
          </div>
        </div>
      `);

      marker.on('click', () => {
        setSelectedComplaint(c);
      });

      marker.addTo(layer);
    });
  }, [filtered]);

  const focusComplaint = (c: Complaint) => {
    setSelectedComplaint(c);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([c.coordinates.lat, c.coordinates.lng], 15, {
        animate: true,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 shadow-physical flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
            <Filter className="w-4 h-4" aria-hidden="true" />
            <span>Map Filters:</span>
          </div>

          <select
            aria-label="Map Category Filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | ComplaintCategory)}
            className="px-3 py-2 text-sm font-medium bg-[#F8F7F4] border border-[#E5E2DC] rounded-xl"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Map Priority Filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'All' | ComplaintPriority)}
            className="px-3 py-2 text-sm font-medium bg-[#F8F7F4] border border-[#E5E2DC] rounded-xl"
          >
            {PRIORITIES.map((pri) => (
              <option key={pri} value={pri}>
                {pri === 'All' ? 'All Priorities' : pri}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#57534E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#B91C1C]" /> Critical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#B45309]" /> High
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#334155]" /> Normal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#78716C]" /> Low
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 relative rounded-2xl overflow-hidden border border-[#E5E2DC] shadow-physical bg-[#F8F7F4]">
          <div ref={mapContainerRef} className={`w-full ${heightClass}`} />
          {tileOffline && (
            <div className="absolute bottom-3 left-3 right-3 z-[400] bg-white/95 backdrop-blur border border-[#FDE68A] rounded-xl px-3.5 py-2 text-xs text-[#57534E] shadow-sm">
              OpenStreetMap base tiles are unreachable offline; complaint coordinates remain
              interactive in the panel.
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 shadow-physical flex flex-col gap-4 max-h-[480px]">
          {selectedComplaint && (
            <div className="rounded-xl bg-[#FFF7ED]/70 border border-[#FED7AA] p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="tabular-mono text-xs font-bold text-[#334155]">
                  {selectedComplaint.id}
                </span>
                <PriorityBadge priority={selectedComplaint.priority} />
              </div>
              <h3 className="text-sm font-bold text-[#1C1917]">{selectedComplaint.category}</h3>
              <p className="text-xs text-[#57534E] mt-1">{selectedComplaint.description}</p>
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <StatusBadge status={selectedComplaint.status} />
                <Link
                  to={`/authority/complaints/${selectedComplaint.id}`}
                  className="text-xs font-bold text-[#C2410C] hover:underline"
                >
                  Open Details →
                </Link>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#57534E] px-1">
            <span>Mapped Locations ({filtered.length})</span>
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.map((item) => {
              const active = selectedComplaint?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => focusComplaint(item)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    active
                      ? 'bg-[#FFF7ED] border-[#C2410C] shadow-sm'
                      : 'bg-[#F8F7F4] border-[#E5E2DC] hover:border-[#C2410C]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-mono text-xs font-bold text-[#334155]">{item.id}</span>
                    <PriorityBadge priority={item.priority} />
                  </div>
                  <p className="text-xs font-semibold text-[#1C1917] mt-1">{item.category}</p>
                  <p className="text-xs text-[#57534E] mt-0.5 flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 text-[#C2410C] shrink-0" aria-hidden="true" />
                    <span>{item.location}</span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
