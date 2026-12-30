// Google Maps embed (no API key required — uses the free maps.google.com/maps embed URL).
export default function MapEmbed({ query, zoom = 14, height = 420 }: { query: string; zoom?: number; height?: number }) {
  if (!query) return null;
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${Math.min(21, Math.max(3, zoom))}&output=embed`;
  return (
    <iframe
      title={`Map: ${query}`}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className="w-full rounded-2xl border border-white/10"
      style={{ height }}
    />
  );
}
