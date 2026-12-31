import React, { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { SITE_CONFIG } from '../config/siteConfig';

const MAP_WIDTH = 920;
const MAP_HEIGHT = 460;
const MIN_LON = -175;
const MAX_LON = 180;
const MAX_LAT = 82;
const MIN_LAT = -58;

function project([lon, lat]: [number, number]): [number, number] {
  const x = ((lon - MIN_LON) / (MAX_LON - MIN_LON)) * MAP_WIDTH;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * MAP_HEIGHT;
  return [x, y];
}

function ringToPath(ring: Position[]): string {
  if (ring.length < 2) return '';
  let d = '';
  let prevLon: number | null = null;
  let crossedDateLine = false;
  for (let i = 0; i < ring.length; i++) {
    const lon = ring[i][0];
    const lat = ring[i][1];
    const [x, y] = project([lon, lat]);
    const isJump = prevLon !== null && Math.abs(lon - prevLon) > 150;
    if (isJump) crossedDateLine = true;
    const cmd = prevLon === null || isJump ? 'M' : 'L';
    d += `${cmd}${x.toFixed(1)},${y.toFixed(1)}`;
    prevLon = lon;
  }
  return crossedDateLine ? d : `${d}Z`;
}

function geometryToPath(geometry: Geometry): string {
  if (geometry.type === 'Polygon') {
    return geometry.coordinates.map(ringToPath).join('');
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates
      .map((poly) => poly.map(ringToPath).join(''))
      .join('');
  }
  return '';
}

interface MapHub {
  id: string;
  label: string;
  countries: string;
  note: string;
  coords: [number, number];
  curveLift: number;
  isOrigin?: boolean;
}

const INDIA_HUB: MapHub = {
  id: 'india',
  label: 'Delhi, India (Headquarters)',
  countries: 'India · South Asia',
  note: 'Home of DivyaShakti Occult Sciences, broadcasting live interactive classes worldwide.',
  coords: [77.21, 28.61],
  curveLift: 0,
  isOrigin: true,
};

const GLOBAL_HUBS: MapHub[] = [
  {
    id: 'usa',
    label: 'North America',
    countries: 'United States · Canada · Mexico',
    note: 'Seekers and working professionals joining weekend & replay-supported batches across EST/PST.',
    coords: [-98.5, 39.2],
    curveLift: -96,
  },
  {
    id: 'canada',
    label: 'Northern Americas',
    countries: 'Canada · Greenland',
    note: 'Growing diaspora and spiritual learners enrolled in angelic and healing programs.',
    coords: [-82.0, 62.0],
    curveLift: -70,
  },
  {
    id: 'europe',
    label: 'Europe & UK',
    countries: 'UK · Germany · France · Netherlands · Nordics',
    note: 'Live online cohorts accessible comfortably from GMT and CET evening schedules.',
    coords: [9.5, 51.0],
    curveLift: -54,
  },
  {
    id: 'latam',
    label: 'Latin America & Caribbean',
    countries: 'Brazil · Trinidad · Suriname · Guyana',
    note: 'Self-paced LMS access and downloadable ₹99 PDF guides serving Spanish & English readers.',
    coords: [-59.0, -8.5],
    curveLift: 58,
  },
  {
    id: 'africa-north',
    label: 'Middle East & North Africa',
    countries: 'UAE · Oman · Egypt · Morocco · Saudi Arabia',
    note: 'Strong participation across Gulf cities with convenient IST evening live class timings.',
    coords: [24.0, 24.0],
    curveLift: -28,
  },
  {
    id: 'africa-south',
    label: 'Sub-Saharan & Southern Africa',
    countries: 'South Africa · Kenya · Mauritius · Nigeria',
    note: 'Independent practitioners studying structured modalities and verifying certificates online.',
    coords: [24.5, -24.5],
    curveLift: 28,
  },
  {
    id: 'east-asia',
    label: 'East Asia',
    countries: 'Japan · South Korea · Hong Kong · Taiwan',
    note: 'Learners exploring Vedic breath science, dowsing, and angelic study tracks globally.',
    coords: [122.0, 35.5],
    curveLift: -42,
  },
  {
    id: 'sea',
    label: 'Southeast Asia',
    countries: 'Singapore · Malaysia · Indonesia · Thailand',
    note: 'One of our most active regions for live workshops, masterclasses, and digital guides.',
    coords: [106.0, 2.5],
    curveLift: -18,
  },
  {
    id: 'oceania',
    label: 'Australia & Oceania',
    countries: 'Australia · New Zealand · Fiji',
    note: 'Flexible access to live sessions and recorded study material across AEST/NZST time zones.',
    coords: [134.0, -25.0],
    curveLift: -20,
  },
];

function buildArcPath(
  from: [number, number],
  to: [number, number],
  curveLift: number,
): string {
  const [x1, y1] = project(from);
  const [x2, y2] = project(to);
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + curveLift;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

interface GlobalPresenceSectionProps {
  id?: string;
  altBackground?: boolean;
}

export const GlobalPresenceSection: React.FC<GlobalPresenceSectionProps> = ({
  id = 'global-presence',
  altBackground = false,
}) => {
  const [activeHubId, setActiveHubId] = useState<string>('india');

  const countryPaths = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(
      topo,
      topo.objects.countries,
    ) as unknown as FeatureCollection;

    return fc.features
      .filter((f) => String(f.id) !== '010') // Exclude Antarctica for clean map balance
      .map((f, idx) => ({
        id: String(f.id ?? idx),
        d: f.geometry ? geometryToPath(f.geometry) : '',
      }))
      .filter((p) => p.d.length > 0);
  }, []);

  const [originX, originY] = project(INDIA_HUB.coords);

  return (
    <section
      id={id}
      className={`section-pad ds-global-section${altBackground ? ' ds-section-alt' : ''}`}
      aria-labelledby="ds-global-heading"
    >
      <div className="container ds-global-grid">
        {/* Left: Accurate Vector World Map with Golden Dashed Arcs & Pins */}
        <div className="ds-global-map-col">
          <div className="ds-global-map-wrap">
            <svg
              width="100%"
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="xMidYMid meet"
              className="ds-global-svg"
              role="img"
              aria-label="World map showing DivyaShakti students learning from 100+ countries connected to Delhi, India"
            >
              <defs>
                <filter id="ds-pin-shadow" x="-30%" y="-20%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.28" />
                </filter>
                <clipPath id="ds-pin-clip-dest">
                  <circle cx="0" cy="-24.5" r="9.8" />
                </clipPath>
                <clipPath id="ds-pin-clip-origin">
                  <circle cx="0" cy="-29" r="11.8" />
                </clipPath>
                <marker
                  id="ds-arc-arrow"
                  viewBox="0 0 8 8"
                  refX="6"
                  refY="4"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto"
                >
                  <path d="M1,1 L7,4 L1,7 Z" className="ds-global-arc-arrow" />
                </marker>
              </defs>

              {/* Subtle country polygons */}
              <g className="ds-global-land-group">
                {countryPaths.map((country) => (
                  <path
                    key={country.id}
                    d={country.d}
                    className={`ds-global-country${country.id === '356' ? ' is-india' : ''}`}
                  />
                ))}
              </g>

              {/* Curved dashed golden routes radiating from Delhi, India */}
              <g className="ds-global-arcs" aria-hidden="true">
                {GLOBAL_HUBS.map((hub) => {
                  const isActive = activeHubId === hub.id;
                  return (
                    <path
                      key={hub.id}
                      d={buildArcPath(INDIA_HUB.coords, hub.coords, hub.curveLift)}
                      className={`ds-global-arc${isActive ? ' is-active' : ''}`}
                    />
                  );
                })}
              </g>

              {/* Destination Region Pins */}
              <g className="ds-global-pins">
                {GLOBAL_HUBS.map((hub) => {
                  const [px, py] = project(hub.coords);
                  const isActive = activeHubId === hub.id;
                  return (
                    <g
                      key={hub.id}
                      transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}
                      className={`ds-global-pin${isActive ? ' is-active' : ''}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${hub.label}: ${hub.countries}`}
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveHubId(hub.id)}
                      onFocus={() => setActiveHubId(hub.id)}
                      onClick={() => setActiveHubId(hub.id)}
                    >
                      <title>{`${hub.label} (${hub.countries})`}</title>
                      <g filter="url(#ds-pin-shadow)" transform="translate(0, -4)">
                        <path
                          d="M0,0 C-7.8,-10.5 -13,-17.5 -13,-24.5 C-13,-31.7 -7.2,-37.5 0,-37.5 C7.2,-37.5 13,-31.7 13,-24.5 C13,-17.5 7.8,-10.5 0,0 Z"
                          className="ds-global-pin-shape"
                        />
                        <circle cx="0" cy="-24.5" r="9.8" className="ds-global-pin-inner" />
                        <image
                          href={SITE_CONFIG.assets.faviconUrl}
                          x="-11.5"
                          y="-36"
                          width="23"
                          height="23"
                          preserveAspectRatio="xMidYMid slice"
                          clipPath="url(#ds-pin-clip-dest)"
                        />
                      </g>
                      <circle cx="0" cy="0" r="3" className="ds-global-pin-dot" />
                    </g>
                  );
                })}

                {/* Origin Pin: Delhi, India */}
                <g
                  transform={`translate(${originX.toFixed(1)}, ${originY.toFixed(1)})`}
                  className={`ds-global-pin is-origin${activeHubId === 'india' ? ' is-active' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label="Delhi, India - DivyaShakti Headquarters"
                  aria-pressed={activeHubId === 'india'}
                  onMouseEnter={() => setActiveHubId('india')}
                  onFocus={() => setActiveHubId('india')}
                  onClick={() => setActiveHubId('india')}
                >
                  <title>{INDIA_HUB.label}</title>
                  <g filter="url(#ds-pin-shadow)" transform="translate(0, -4)">
                    <path
                      d="M0,0 C-9.4,-12.5 -15.6,-20.5 -15.6,-29 C-15.6,-37.6 -8.6,-44.6 0,-44.6 C8.6,-44.6 15.6,-37.6 15.6,-29 C15.6,-20.5 9.4,-12.5 0,0 Z"
                      className="ds-global-pin-shape is-origin"
                    />
                    <circle cx="0" cy="-29" r="11.8" className="ds-global-pin-inner is-origin" />
                    <image
                      href={SITE_CONFIG.assets.faviconUrl}
                      x="-14"
                      y="-43"
                      width="28"
                      height="28"
                      preserveAspectRatio="xMidYMid slice"
                      clipPath="url(#ds-pin-clip-origin)"
                    />
                  </g>
                  <circle cx="0" cy="0" r="3.6" className="ds-global-pin-dot is-origin" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Headline & Divya Ecosystem Global Copy */}
        <div className="ds-global-copy-col">
          <span className="section-kicker">Global Divya Ecosystem</span>
          <h2 className="ds-global-title" id="ds-global-heading">
            Our Courses Are Popular in{' '}
            <span className="ds-global-accent">100+ Countries</span>
          </h2>
          <p className="ds-global-prose">
            Students across 100+ countries study, enroll, and practice on the DivyaShakti ecosystem, from live interactive masterclasses and multi-day workshops to self-paced LMS courses and downloadable remedy guides.
          </p>
          <p className="ds-global-prose">
            Designed for curious beginners, working professionals, spiritual seekers, and practitioners worldwide, our platform combines authentic traditional instruction, practical clarity, and flexible online access across time zones.
          </p>
        </div>
      </div>
    </section>
  );
};
