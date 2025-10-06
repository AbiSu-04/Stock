// pages/index.js
import { useState } from 'react';
import useSWR from 'swr';
import dynamic from 'next/dynamic';
import PriceCard from '../components/PriceCard';

// dynamic import for Chart (no SSR)
const Line = dynamic(() => import('react-chartjs-2').then(m => m.Line), { ssr: false });

const fetcher = (url) => fetch(url).then(r => r.json());

export default function Home() {
  const [symbol, setSymbol] = useState('AAPL');
  const [query, setQuery] = useState('AAPL');

  const { data, error, isLoading, mutate } = useSWR(
    () => `/api/quote?symbol=${encodeURIComponent(symbol)}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  const onSearch = (e) => {
    e.preventDefault();
    setSymbol(query.trim().toUpperCase());
  };

  // build chart data when data available
  const chartData = data?.points ? {
    labels: data.points.map(p => new Date(p.t).toLocaleTimeString()),
    datasets: [{ label: `${symbol} (5min)`, data: data.points.map(p => p.price), tension: 0.3 }]
  } : null;

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 28, maxWidth: 900, margin: '0 auto' }}>
      <h1>Stock Price Dashboard</h1>

      <form onSubmit={onSearch} style={{ marginBottom: 16 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter ticker (e.g. AAPL, MSFT, TSLA)"
          style={{ padding: 8, fontSize: 16, width: 240 }}
        />
        <button style={{ padding: '8px 12px', marginLeft: 8 }} type="submit">Fetch</button>
        <button type="button" onClick={() => mutate()} style={{ marginLeft: 8 }}>Refresh</button>
      </form>

      {isLoading && <div>Loading…</div>}
      {error && <div style={{ color: 'red' }}>Error: {error.error || 'Failed to fetch'}</div>}

      {data && data.latest ? (
        <>
          <PriceCard symbol={symbol} latest={data.latest} />
          <div style={{ marginTop: 18 }}>
            {chartData ? <Line data={chartData} /> : <div>No chart data</div>}
          </div>
        </>
      ) : data && data.error ? (
        <pre style={{ color: 'crimson' }}>{JSON.stringify(data, null, 2)}</pre>
      ) : null}

      <footer style={{ marginTop: 30, color: '#666', fontSize: 13 }}>
        Demo uses Alpha Vantage (5min intraday). For production use use a paid provider or websocket feed. 
      </footer>
    </div>
  );
}
