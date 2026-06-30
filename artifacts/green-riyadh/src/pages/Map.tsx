import { useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useListLocations, useListDistricts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import 'leaflet/dist/leaflet.css';
import { Navigation, Trees, MapPin } from "lucide-react";
import { Link } from "wouter";

// Fix default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconRetinaUrl: iconRetina,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Custom green marker
const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const i18n = {
  en: {
    title: "Planting Map",
    desc: "Explore approved planting locations across Riyadh",
    filterDistrict: "Filter by District",
    allDistricts: "All Districts",
    capacity: "Capacity",
    planted: "Planted",
    navigate: "Navigate",
    submitHere: "Plant Here",
    loading: "Loading map data...",
  },
  ar: {
    title: "خريطة التشجير",
    desc: "استكشف مواقع الزراعة المعتمدة في الرياض",
    filterDistrict: "تصفية حسب الحي",
    allDistricts: "جميع الأحياء",
    capacity: "السعة",
    planted: "تم زراعتها",
    navigate: "توجيه",
    submitHere: "ازرع هنا",
    loading: "جاري تحميل الخريطة...",
  }
};

// Component to handle map centering when a district is selected
function MapCenterer({ lat, lng, zoom }: { lat: number; lng: number; zoom: number }) {
  const map = useMap();
  map.setView([lat, lng], zoom);
  return null;
}

export default function PlantingMap() {
  const { lang } = useAuth();
  const t = i18n[lang];
  const [districtId, setDistrictId] = useState<string>("all");
  
  const { data: districts } = useListDistricts();
  const { data: locations, isLoading } = useListLocations({
    districtId: districtId !== "all" ? parseInt(districtId) : undefined
  });

  const center: [number, number] = [24.7136, 46.6753]; // Default Riyadh center
  const [mapCenter, setMapCenter] = useState<{lat: number, lng: number, zoom: number}>({ 
    lat: center[0], lng: center[1], zoom: 11 
  });

  const handleDistrictChange = (value: string) => {
    setDistrictId(value);
    if (value !== "all" && districts) {
      const dist = districts.find(d => d.id === parseInt(value));
      if (dist) {
        setMapCenter({ lat: dist.lat, lng: dist.lng, zoom: 14 });
      }
    } else {
      setMapCenter({ lat: center[0], lng: center[1], zoom: 11 });
    }
  };

  const getDirectionsUrl = (lat: number, lng: number) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="bg-card border-b border-border p-4 z-10 shadow-sm relative">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              {t.title}
            </h1>
            <p className="text-muted-foreground text-sm">{t.desc}</p>
          </div>
          
          <div className="w-full md:w-64">
            <Select value={districtId} onValueChange={handleDistrictChange}>
              <SelectTrigger>
                <SelectValue placeholder={t.filterDistrict} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.allDistricts}</SelectItem>
                {districts?.map(d => (
                  <SelectItem key={d.id} value={d.id.toString()}>
                    {lang === 'ar' ? d.nameAr : d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex-grow relative bg-muted z-0">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-20">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
              <p className="font-medium">{t.loading}</p>
            </div>
          </div>
        )}
        
        <MapContainer 
          center={[mapCenter.lat, mapCenter.lng]} 
          zoom={mapCenter.zoom} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapCenterer lat={mapCenter.lat} lng={mapCenter.lng} zoom={mapCenter.zoom} />
          
          {locations?.map(loc => (
            <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={greenIcon}>
              <Popup className="custom-popup">
                <div className="p-1 min-w-[200px]" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  <h3 className="font-bold text-lg mb-1">
                    {lang === 'ar' ? loc.nameAr : loc.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 border-b border-border pb-2">
                    {lang === 'ar' ? loc.districtNameAr || loc.districtName : loc.districtName}
                  </p>
                  
                  <div className="flex justify-between items-center text-sm mb-4">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground">{t.capacity}</span>
                      <span className="font-semibold">{loc.capacity}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-muted-foreground">{t.planted}</span>
                      <span className="font-semibold text-primary">{loc.treesPlanted}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1 text-xs h-8"
                      onClick={() => window.open(getDirectionsUrl(loc.lat, loc.lng), '_blank')}
                    >
                      <Navigation className="w-3 h-3 mr-1 rtl:ml-1 rtl:mr-0" />
                      {t.navigate}
                    </Button>
                    <Link href={`/submit?locationId=${loc.id}&districtId=${loc.districtId}`}>
                      <Button size="sm" className="flex-1 text-xs h-8">
                        <Trees className="w-3 h-3 mr-1 rtl:ml-1 rtl:mr-0" />
                        {t.submitHere}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}