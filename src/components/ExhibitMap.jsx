import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './ExhibitMap.module.css';
import { Icon } from '../icons/Icon';
import { LUOGO_TINTS } from '../lib/exhibits';
import { clusterPlaces } from '../lib/mappa';

const MILANO = [45.4668, 9.1865];
const MILANO_BOUNDS = [[45.35, 9.03], [45.56, 9.3]];
const PIN = 36;

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Every marker is an empty div owned by Leaflet, filled by React through a portal.
function Pin({ places, selected, onPress }) {
  if (places.length > 1) {
    return (
      <button type="button" className={`${styles.pin} ${styles.cluster}`} onClick={onPress} aria-label={`${places.length} luoghi vicini, ingrandisci`}>
        {places.length}
      </button>
    );
  }
  const [place] = places;
  const { luogo } = place.items[0];
  return (
    <button
      type="button"
      className={`${styles.pin} ${selected ? styles.selected : ''}`}
      style={{ '--pin': (LUOGO_TINTS[luogo] || LUOGO_TINTS.altro).accent }}
      onClick={onPress}
      aria-pressed={selected}
      aria-label={`${place.nome}, ${plural(place.items.length, 'voce', 'voci')}`}
      title={place.nome}
    >
      <Icon name={luogo} size={18} />
      {place.items.length > 1 && <span className={styles.badge}>{place.items.length}</span>}
    </button>
  );
}

// The map frames the places whenever `fitKey` changes; when it is empty it stays
// on the city centre. `inset` is how much of the map the panel covers, in pixels.
export function ExhibitMap({ places, fitKey, selectedKey, onSelect, inset }) {
  const boxRef = useRef(null);
  const [leaflet, setLeaflet] = useState(null);
  const [failed, setFailed] = useState(false);
  const [markers, setMarkers] = useState([]);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState('');
  const meRef = useRef(null);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  useEffect(() => {
    let map;
    let resize;
    let cancelled = false;
    import('../lib/leaflet')
      .then(({ default: L }) => {
        if (cancelled) return;
        map = L.map(boxRef.current, { center: MILANO, zoom: 13, minZoom: 11, maxZoom: 19, zoomControl: false });
        map.attributionControl.setPrefix(false);
        L.control.zoom({ position: 'bottomright', zoomInTitle: 'Ingrandisci', zoomOutTitle: 'Riduci' }).addTo(map);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          className: styles.tiles,
          attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
        }).addTo(map);
        map.on('click', () => onSelectRef.current(null));
        resize = new ResizeObserver(() => map.invalidateSize());
        resize.observe(boxRef.current);
        setLeaflet({ L, map });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      resize?.disconnect();
      map?.remove();
      meRef.current = null;
      setLeaflet(null);
    };
  }, []);

  const placesRef = useRef(places);
  useEffect(() => {
    placesRef.current = places;
  });
  const hasPlaces = places.length > 0;
  useEffect(() => {
    if (!leaflet || !hasPlaces || !fitKey) return;
    const { L, map } = leaflet;
    map.fitBounds(L.latLngBounds(placesRef.current.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: 15 });
  }, [leaflet, hasPlaces, fitKey]);

  useEffect(() => {
    if (!leaflet) return undefined;
    const { L, map } = leaflet;
    const layer = L.layerGroup().addTo(map);
    function draw() {
      layer.clearLayers();
      const project = (p) => map.project([p.lat, p.lng], map.getZoom());
      setMarkers(clusterPlaces(places, project, PIN).map((group) => {
        const node = document.createElement('div');
        L.DomEvent.disableClickPropagation(node);
        const center = L.latLngBounds(group.map((p) => [p.lat, p.lng])).getCenter();
        // Keyboard focus belongs to the button inside, not to Leaflet's wrapper.
        L.marker(center, { icon: L.divIcon({ className: '', html: node, iconSize: [PIN, PIN] }), keyboard: false }).addTo(layer);
        return { id: group.map((p) => p.key).join('|'), node, places: group };
      }));
    }
    draw();
    map.on('zoomend', draw);
    return () => {
      map.off('zoomend', draw);
      layer.remove();
    };
  }, [leaflet, places]);

  // Keep the chosen pin clear of the panel.
  useEffect(() => {
    const place = places.find((p) => p.key === selectedKey);
    if (!leaflet || !place) return;
    leaflet.map.panInside([place.lat, place.lng], { paddingTopLeft: [inset.left + 40, 40], paddingBottomRight: [72, inset.bottom + 40] });
  }, [leaflet, places, selectedKey, inset]);

  function press(group) {
    if (group.length === 1) {
      onSelect(group[0].key);
      return;
    }
    const { L, map } = leaflet;
    const bounds = L.latLngBounds(group.map((p) => [p.lat, p.lng]));
    // Always zoom by at least one step, or a tight cluster might not open.
    const zoom = Math.max(map.getZoom() + 1, Math.min(map.getBoundsZoom(bounds, false, L.point(96, 96)), 18));
    map.setView(bounds.getCenter(), zoom);
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage('Il browser non permette di rilevare la posizione.');
      return;
    }
    setLocating(true);
    setMessage('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        // The page may have been left while waiting for the permission.
        if (!boxRef.current) return;
        const { L, map } = leaflet;
        const here = L.latLng(coords.latitude, coords.longitude);
        if (!L.latLngBounds(MILANO_BOUNDS).contains(here)) {
          setMessage('Sei fuori Milano: la mappa resta sulla città.');
          return;
        }
        if (meRef.current) meRef.current.setLatLng(here);
        else {
          meRef.current = L.marker(here, {
            icon: L.divIcon({ className: styles.me, iconSize: [18, 18] }), interactive: false, keyboard: false,
          }).addTo(map);
        }
        map.setView(here, 15);
      },
      (error) => {
        setLocating(false);
        setMessage(error.code === 1
          ? 'Posizione non autorizzata: puoi cambiarlo nelle impostazioni del browser.'
          : 'Non riesco a trovare la tua posizione. Riprova.');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  }

  return (
    <div className={styles.wrap}>
      <div ref={boxRef} className={styles.map} role="region" aria-label="Mappa dei luoghi" />
      {markers.map((m) => createPortal(
        <Pin
          places={m.places}
          selected={m.places.length === 1 && m.places[0].key === selectedKey}
          onPress={() => press(m.places)}
        />,
        m.node,
        m.id,
      ))}
      {leaflet && (
        <button type="button" className={`press ${styles.locate}`} onClick={locate} disabled={locating} aria-label="Mostra la mia posizione" title="Mostra la mia posizione">
          <Icon name="locate" size={18} />
        </button>
      )}
      <div className={styles.message} role="status">
        {failed ? 'Non riesco a caricare la mappa. Controlla la connessione e ricarica la pagina.' : message}
      </div>
    </div>
  );
}
