import React, { useEffect, useRef } from 'react';

function waitFor(conditionFn, interval = 100, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      if (conditionFn()) return resolve();
      if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for condition'));
      setTimeout(check, interval);
    };
    check();
  });
}

export default function WorldMap({ dataByCountry }) {
  const mapRef = useRef();

  useEffect(() => {
    // wait until jQuery and vectorMap are available
    waitFor(() => window.jQuery && window.jQuery.fn && window.jQuery.fn.vectorMap)
      .then(() => {
        const $el = window.jQuery(mapRef.current);

        // destroy existing if any
        try {
          const existing = $el.vectorMap('get', 'mapObject');
          if (existing) $el.vectorMap('destroy');
        } catch {}

        $el.vectorMap({
          map: 'world_mill_en',
          backgroundColor: 'transparent',
          regionStyle: {
            initial: {
              fill: '#e4e4e4',
              'fill-opacity': 1,
              stroke: 'none',
              'stroke-width': 0,
              'stroke-opacity': 1,
            },
          },
          series: {
            regions: [
              {
                values: dataByCountry,
                scale: ['#C8EEFF', '#0071A4'],
                normalizeFunction: 'polynomial',
              },
            ],
          },
          onRegionTipShow: function (e, el, code) {
            const val = (dataByCountry && dataByCountry[code]) || 0;
            el.html(`${el.html()}: ${val} articles`);
          },
        });
      })
      .catch((err) => {
        console.warn('WorldMap: could not initialize jVectorMap:', err);
      });
  }, [dataByCountry]);

  return <div ref={mapRef} style={{ height: '300px', width: '100%' }} />;
}
