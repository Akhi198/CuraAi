import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, Compass, Maximize2, ZoomIn, ZoomOut, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GoogleMapViewProps {
  location?: string;
  latitude?: number;
  longitude?: number;
  title?: string;
  height?: string;
  className?: string;
  showControls?: boolean;
  zoom?: number;
}

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  location = 'Apollo Hospital, Sarita Vihar, New Delhi',
  latitude,
  longitude,
  title = 'Location Map',
  height = '360px',
  className = '',
  showControls = true,
  zoom: initialZoom = 15,
}) => {
  const [zoom, setZoom] = useState(initialZoom);
  const [mapType, setMapType] = useState<'m' | 'k'>('m'); // 'm' = normal roadmap, 'k' = satellite
  const [isLoading, setIsLoading] = useState(true);

  // Build query string for Google Maps Embed API (Free URL-based format)
  const searchQuery = latitude && longitude ? `${latitude},${longitude}` : location;
  const encodedQuery = encodeURIComponent(searchQuery);
  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`;
  const fullMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 1, 20));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 1, 5));
  const toggleMapType = () => setMapType((prev) => (prev === 'm' ? 'k' : 'm'));

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-border shadow-md bg-card ${className}`}>
      {/* Map Header Toolbar */}
      {showControls && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-card/90 backdrop-blur border-b border-border text-xs">
          <div className="flex items-center gap-2 font-medium truncate max-w-[65%]">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0 animate-bounce" />
            <span className="truncate">{title || location}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleMapType}
              className="h-7 px-2 text-xs gap-1"
              title="Toggle Satellite / Road Map"
            >
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span className="hidden sm:inline">{mapType === 'm' ? 'Satellite' : 'Roadmap'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              className="h-7 w-7 p-0"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              className="h-7 w-7 p-0"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 h-7 px-2.5 text-xs font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
              title="Open Google Maps Directions"
            >
              <Navigation className="w-3 h-3" />
              <span>Navigate</span>
            </a>
          </div>
        </div>
      )}

      {/* Map View Frame */}
      <div className="relative w-full" style={{ height }}>
        {isLoading && (
          <div className="absolute inset-0 bg-accent/40 backdrop-blur-sm flex flex-col items-center justify-center gap-2 z-10">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground font-medium">Loading Google Map...</p>
          </div>
        )}

        <iframe
          title={`Google Map - ${title}`}
          src={embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setIsLoading(false)}
          className="w-full h-full"
        />

        {/* Floating Open in Full Map Button */}
        <div className="absolute bottom-3 right-3 z-10">
          <a
            href={fullMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-background/90 hover:bg-background text-foreground text-xs font-medium rounded-full shadow-lg border border-border backdrop-blur transition-transform hover:scale-105"
          >
            <ExternalLink className="w-3.5 h-3.5 text-primary" />
            <span>Open in Google Maps</span>
          </a>
        </div>
      </div>
    </div>
  );
};
