import React, { useEffect, useRef } from 'react';
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,      // << add this
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,      // << and register it
  Title,
  Tooltip,
  Legend,
  Filler
);


export default function SentimentTrendChart({ trendData }) {
  const canvasRef = useRef();

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');

    const labels = trendData.map((d) => d.date);
    const data = {
      labels,
      datasets: [
        {
          label: 'Positive',
          data: trendData.map((d) => d.positive),
          backgroundColor: 'rgba(60,141,188,0.2)',
          borderColor: '#3c8dbc',
          fill: true,
          tension: 0.3,
        },
        {
          label: 'Negative',
          data: trendData.map((d) => d.negative),
          backgroundColor: 'rgba(245,54,54,0.2)',
          borderColor: '#f5365c',
          fill: true,
          tension: 0.3,
        },
        {
          label: 'Neutral',
          data: trendData.map((d) => d.neutral),
          backgroundColor: 'rgba(248,206,26,0.2)',
          borderColor: '#f8ce1a',
          fill: true,
          tension: 0.3,
        },
      ],
    };

    const chart = new Chart(ctx, {
      type: 'line',
      data,
      options: {
        maintainAspectRatio: false,
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top' } },
        scales: {
          y: { beginAtZero: true, max: 1.0 },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [trendData]);

  return (
    <div style={{ height: '300px', position: 'relative' }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
