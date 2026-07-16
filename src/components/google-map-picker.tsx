"use client";

import Script from "next/script";
import { LocateFixed, MapPin } from "lucide-react";
import { useCallback, useRef, useState } from "react";

type Coordinates = { latitude: number; longitude: number };
type LatLng = { lat: number; lng: number };
type LatLngValue = { lat(): number; lng(): number };
type MapEvent = { latLng?: LatLngValue };
type MapObject = { addListener(event: string, callback: (event: MapEvent) => void): void; setCenter(value: LatLng): void };
type MarkerObject = { addListener(event: string, callback: () => void): void; getPosition(): LatLngValue | null; setPosition(value: LatLng): void };
type GoogleMaps = { Map: new (element: HTMLElement, options: Record<string, unknown>) => MapObject; Marker: new (options: { position: LatLng; map: MapObject; draggable: boolean; title: string }) => MarkerObject };

export function GoogleMapPicker({ value, onChange }: { value: Coordinates; onChange: (value: Coordinates) => void }) {
  const container = useRef<HTMLDivElement>(null); const mapRef = useRef<MapObject | null>(null); const markerRef = useRef<MarkerObject | null>(null); const [ready,setReady]=useState(false); const [message,setMessage]=useState("");
  const initialise = useCallback(() => { if (!container.current || mapRef.current) return; const namespace = (window as typeof window & { google?: { maps?: GoogleMaps } }).google?.maps; if (!namespace || typeof namespace.Map !== "function" || typeof namespace.Marker !== "function") return setMessage("Google Maps is still loading. Refresh the page or enter the location manually."); const center={lat:value.latitude,lng:value.longitude}; const map=new namespace.Map(container.current,{center,zoom:14,mapTypeControl:false,streetViewControl:false,fullscreenControl:true,gestureHandling:"greedy"}); const marker=new namespace.Marker({position:center,map,draggable:true,title:"Incident location"}); const update=(position:LatLngValue|null)=>{if(position)onChange({latitude:position.lat(),longitude:position.lng()});}; map.addListener("click",(event)=>{if(event.latLng){marker.setPosition({lat:event.latLng.lat(),lng:event.latLng.lng()});update(event.latLng);}}); marker.addListener("dragend",()=>update(marker.getPosition())); mapRef.current=map;markerRef.current=marker;setReady(true);setMessage(""); },[onChange,value.latitude,value.longitude]);
  function locate(){if(!navigator.geolocation)return setMessage("Location services are unavailable on this device.");setMessage("Locating you…");navigator.geolocation.getCurrentPosition((position)=>{const next={latitude:position.coords.latitude,longitude:position.coords.longitude};onChange(next);const point={lat:next.latitude,lng:next.longitude};mapRef.current?.setCenter(point);markerRef.current?.setPosition(point);setMessage("Your location is pinned. Drag the marker if needed.");},()=>setMessage("Location permission was not granted. Tap the map to place the pin."),{enableHighAccuracy:true,timeout:12000});}
  const key=process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return <div className="overflow-hidden rounded-2xl border border-[#d9e4de] bg-[#e4ece7]"><Script src={`https://maps.googleapis.com/maps/api/js?key=${key}&v=weekly&loading=async`} strategy="afterInteractive" onLoad={initialise} onReady={initialise} onError={()=>setMessage("Google Maps could not load. Check the browser key restrictions.")}/><div ref={container} className="h-[340px] w-full" aria-label="Google Map location picker"/><div className="flex flex-col gap-3 border-t border-[#dce5e0] bg-white p-3 sm:flex-row sm:items-center"><button type="button" onClick={locate} className="flex items-center justify-center gap-2 rounded-xl bg-[#173f35] px-4 py-3 text-xs font-bold text-white"><LocateFixed size={15}/> Use my current GPS</button><span className="flex items-center gap-2 text-[10px] text-[#71847a]"><MapPin size={13} className="text-[#e36e3e]"/>{message|| (ready?"Tap the map or drag the marker to the exact location.":"Loading Google Maps…")}</span></div></div>;
}
