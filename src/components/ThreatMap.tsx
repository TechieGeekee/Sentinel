import { useSecurityContext } from '@/contexts/SecurityContext';
import { lookupGeoIP, getCountryFlag } from '@/lib/geoip';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export function ThreatMap() {
  const { attackLogs } = useSecurityContext();

  const geoData = useMemo(() => {
    const ipSet = new Map<string, { geo: ReturnType<typeof lookupGeoIP>; count: number }>();
    for (const log of attackLogs) {
      const existing = ipSet.get(log.sourceIP);
      if (existing) {
        existing.count++;
      } else {
        ipSet.set(log.sourceIP, { geo: lookupGeoIP(log.sourceIP), count: 1 });
      }
    }
    return Array.from(ipSet.values());
  }, [attackLogs]);

  const countryStats = useMemo(() => {
    const map = new Map<string, { country: string; code: string; count: number }>();
    for (const d of geoData) {
      const existing = map.get(d.geo.countryCode);
      if (existing) {
        existing.count += d.count;
      } else {
        map.set(d.geo.countryCode, { country: d.geo.country, code: d.geo.countryCode, count: d.count });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [geoData]);

  // Convert lat/lng to SVG coordinates (simple equirectangular projection)
  const toSvg = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * 800,
    y: ((90 - lat) / 180) * 400,
  });

  return (
    <div className="space-y-4">
      {/* Map */}
      <div className="relative bg-muted/30 rounded-xl border border-border overflow-hidden">
        <svg viewBox="0 0 800 400" className="w-full h-auto" style={{ minHeight: 200 }}>
          {/* Grid */}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 50} x2={800} y2={i * 50} stroke="hsl(var(--border))" strokeWidth={0.5} opacity={0.3} />
          ))}
          {Array.from({ length: 17 }, (_, i) => (
            <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={400} stroke="hsl(var(--border))" strokeWidth={0.5} opacity={0.3} />
          ))}

          {/* Attack points */}
          {geoData.map((d, i) => {
            const pos = toSvg(d.geo.lat, d.geo.lng);
            const size = Math.min(d.count * 3 + 4, 20);
            const color = d.geo.threat === 'high' ? 'hsl(var(--cyber-red))' : d.geo.threat === 'medium' ? 'hsl(var(--cyber-orange))' : 'hsl(var(--cyber-yellow))';
            return (
              <g key={i}>
                <circle cx={pos.x} cy={pos.y} r={size + 4} fill={color} opacity={0.15}>
                  <animate attributeName="r" values={`${size + 2};${size + 8};${size + 2}`} dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.15;0.05;0.15" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx={pos.x} cy={pos.y} r={size} fill={color} opacity={0.6} stroke={color} strokeWidth={1} />
                <text x={pos.x} y={pos.y + 3} textAnchor="middle" fill="white" fontSize={size > 8 ? 8 : 6} fontFamily="monospace" fontWeight="bold">
                  {d.count}
                </text>
              </g>
            );
          })}

          {geoData.length === 0 && (
            <text x={400} y={200} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize={14} fontFamily="monospace">
              No geo data — perform attacks to see the map
            </text>
          )}
        </svg>
      </div>

      {/* Country breakdown */}
      {countryStats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {countryStats.slice(0, 8).map(c => (
            <div key={c.code} className="flex items-center gap-2 bg-muted/30 rounded-lg px-3 py-2 border border-border/50">
              <span className="text-lg">{getCountryFlag(c.code)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{c.country}</p>
                <p className="text-[10px] font-mono text-muted-foreground">{c.count} attacks</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
