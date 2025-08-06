// src/components/WorldMap.jsx
import React from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';

const GEO_URL = 'https://unpkg.com/world-atlas@2.0.2/world/110m.json';

export default function WorldMap({ dataByCountry = {} }) {
  return (
    <ComposableMap projectionConfig={{ scale: 135 }}>
      <Geographies geography={GEO_URL}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const iso = geo.properties.ISO_A2;
            const val = dataByCountry[iso] || 0;
            // zero → very light gray, higher → darker blue
            const opacity = val > 0 ? Math.min(val / 20, 1) * 0.8 + 0.2 : 0.1;
            const fill = val > 0 ? `rgba(55,125,255,${opacity})` : '#EEE';
            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={fill}
                stroke="#DDD"
                style={{
                  default: { outline: 'none' },
                  hover:   { fill: '#377dff', outline: 'none' },
                  pressed: { outline: 'none' },
                }}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
}
