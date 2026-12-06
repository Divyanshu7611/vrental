"use client";
import React, { useEffect, useRef, useState } from "react";
import { MapPin, ExternalLink, Loader2, AlertCircle } from "lucide-react";
import { loadGoogleMaps } from "@/lib/loadGoogleMapsPlaces";

interface PropertyLocationMapProps {
  coordinates?: {
    latitude?: number;
    longitude?: number;
  };
  address: string;
  propertyName: string;
}

declare global {
  interface Window {
    google: any;
  }
}

/** Fallback centre (Jaipur) used only when there are no coordinates and geocoding fails. */
const DEFAULT_CENTER = { lat: 26.9124, lng: 75.7873 };

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!address) {
      resolve(null);
      return;
    }
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results: any[] | null, status: string) => {
      if (status === "OK" && results?.[0]) {
        const loc = results[0].geometry.location;
        resolve({ lat: loc.lat(), lng: loc.lng() });
      } else {
        console.error("Geocoding failed:", status);
        resolve(null);
      }
    });
  });
}

const PropertyLocationMap: React.FC<PropertyLocationMapProps> = ({
  coordinates,
  address,
  propertyName,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    coordinates?.latitude && coordinates?.longitude
      ? { lat: coordinates.latitude, lng: coordinates.longitude }
      : null
  );

  const storedLat = coordinates?.latitude;
  const storedLng = coordinates?.longitude;

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setStatus("loading");
      try {
        await loadGoogleMaps();
        if (cancelled) return;

        const pos =
          storedLat && storedLng
            ? { lat: storedLat, lng: storedLng }
            : (await geocode(address)) ?? DEFAULT_CENTER;
        if (cancelled || !mapRef.current) return;

        setPosition(pos);

        const mapInstance = new window.google.maps.Map(mapRef.current, {
          center: pos,
          zoom: 15,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
          zoomControl: true,
        });

        const markerInstance = new window.google.maps.Marker({
          position: pos,
          map: mapInstance,
          title: propertyName,
          animation: window.google.maps.Animation.DROP,
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 10px; max-width: 250px;">
              <h3 style="font-weight: bold; margin-bottom: 5px; color: #1a202c;">${escapeHtml(propertyName || "")}</h3>
              <p style="color: #4a5568; font-size: 14px; margin-bottom: 10px;">${escapeHtml(address || "")}</p>
              <a
                href="https://www.google.com/maps?q=${pos.lat},${pos.lng}"
                target="_blank"
                rel="noopener noreferrer"
                style="color: #3182ce; text-decoration: underline; font-size: 14px;"
              >
                Open in Google Maps →
              </a>
            </div>
          `,
        });

        markerInstance.addListener("click", () => {
          infoWindow.open(mapInstance, markerInstance);
        });
        infoWindow.open(mapInstance, markerInstance);

        setStatus("ready");
      } catch (e) {
        console.error("PropertyLocationMap:", e);
        if (!cancelled) setStatus("error");
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [storedLat, storedLng, address, propertyName]);

  const mapsUrl = position
    ? `https://www.google.com/maps?q=${position.lat},${position.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "")}`;

  const openInGoogleMaps = () => {
    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          Property Location
        </h3>
        <button
          onClick={openInGoogleMaps}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Open in Maps
        </button>
      </div>

      {/* Map Container */}
      <div className="relative rounded-lg overflow-hidden border-2 border-gray-200 shadow-md">
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Loading map...</p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10 p-4">
            <div className="text-center">
              <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-3">The map could not be loaded.</p>
              <button
                onClick={openInGoogleMaps}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 underline"
              >
                View this address on Google Maps
              </button>
            </div>
          </div>
        )}
        <div
          ref={mapRef}
          className="w-full h-[300px] cursor-pointer"
          onClick={status === "ready" ? openInGoogleMaps : undefined}
        />
      </div>

      {/* Address Display */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-gray-700">
          <span className="font-semibold">Address:</span> {address}
        </p>
        {coordinates?.latitude && coordinates?.longitude && (
          <p className="text-xs text-gray-500 mt-1">
            Coordinates: {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
          </p>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <p className="text-xs text-gray-600">
          💡 <strong>Tip:</strong> Click on the map or the marker to open the location in Google Maps for directions.
        </p>
      </div>
    </div>
  );
};

export default PropertyLocationMap;
