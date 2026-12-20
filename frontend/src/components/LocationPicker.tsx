"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import { useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";

type Position = [number, number];

const toText = ([lat, lng]: Position) => `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

function ClickHandler({ onPick }: { onPick: (position: Position) => void }) {
    useMapEvents({
        click: (e) => {
            const { lat, lng } = e.latlng.wrap();
            onPick([lat, lng]);
        },
    });
    return null;
}

export default function LocationPicker({ value, onChange }: { value: string; onChange: (location: string) => void }) {
    const [map, setMap] = useState<L.Map | null>(null);
    const [position, setPosition] = useState<Position | null>(null);
    const [status, setStatus] = useState("");

    const pick = (next: Position) => {
        setPosition(next);
        setStatus("");
        onChange(toText(next));
    };

    const useMyLocation = () => {
        if (!navigator.geolocation) return setStatus("This browser can't share your location.");
        setStatus("Finding your location…");
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                pick([coords.latitude, coords.longitude]);
                map?.setView([coords.latitude, coords.longitude], 16);
            },
            () => setStatus("Couldn't get your location. Click the map instead."),
        );
    };

    return (
        <fieldset>
            <div className="mb-2 flex items-center justify-between">
                <legend className="float-left text-sm font-semibold text-slate-800">Location</legend>
                <button type="button" onClick={useMyLocation} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <LocateFixed className="h-4 w-4" aria-hidden /> Use my location
                </button>
            </div>
            <div className="relative z-0 h-[320px] overflow-hidden rounded-xl border border-slate-300">
                <MapContainer ref={setMap} center={[20.6, 78.9]} zoom={4} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <ClickHandler onPick={pick} />
                    {position && <CircleMarker center={position} radius={9} pathOptions={{ color: "#4f46e5", fillOpacity: 0.6 }} />}
                </MapContainer>
            </div>
            <p role="status" className="mt-2 text-sm text-slate-600">
                {status || (value ? `Selected: ${value}` : "Zoom in and click the map to choose the spot.")}
            </p>
        </fieldset>
    );
}
