import { useState, useRef } from "react";
import "./OSMLocationInput.css";

// onChange(displayName, lat, lng) — lat/lng optional for backward compat
function OSMLocationInput({ value, onChange, placeholder = "Search location..." }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gpsLoad, setGpsLoad] = useState(false);
  const timer = useRef(null);

  const search = (q) => {
    clearTimeout(timer.current);
    if (q.length < 3) { setResults([]); return; }
    timer.current = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&q=${encodeURIComponent(q)}&countrycodes=in`
        );
        setResults(await res.json());
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 400);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return alert("Location not supported");
    setGpsLoad(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`
          );
          const data = await res.json();
          onChange(data.display_name || `${coords.latitude},${coords.longitude}`, coords.latitude, coords.longitude);
          setResults([]);
        } catch { onChange(`${coords.latitude},${coords.longitude}`, coords.latitude, coords.longitude); }
        finally { setGpsLoad(false); }
      },
      () => { alert("Could not get location. Please allow location access."); setGpsLoad(false); }
    );
  };

  return (
    <div className="osm-wrapper">
      <div className="osm-input-row">
        <input
          className="form-input"
          value={value}
          placeholder={placeholder}
          onChange={e => { onChange(e.target.value, null, null); search(e.target.value); }}
          autoComplete="off"
        />
        <button
          type="button"
          className="osm-gps-btn"
          onClick={useCurrentLocation}
          disabled={gpsLoad}
          title="Use current location"
        >
          {gpsLoad ? "⏳" : "📍"}
        </button>
      </div>
      {loading && <div className="osm-loading">Searching...</div>}
      {results.length > 0 && (
        <ul className="osm-list">
          {results.map(p => (
            <li key={p.place_id} onClick={() => {
              onChange(p.display_name, parseFloat(p.lat), parseFloat(p.lon));
              setResults([]);
            }}>
              <span className="osm-pin">📍</span>
              <span className="osm-name">{p.display_name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default OSMLocationInput;