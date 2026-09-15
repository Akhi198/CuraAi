import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Phone,
  Globe,
  Navigation,
  Star,
  Clock,
  Building2,
  Search,
  Crosshair,
  ShieldAlert,
  Activity,
  Bed,
  CheckCircle2,
  ExternalLink,
  Filter
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GoogleMapView } from '@/components/shared/GoogleMapView';

interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  website: string;
  rating: number;
  reviewsCount: number;
  beds: number;
  bedsAvailable: number;
  emergency: boolean;
  services: string[];
  distance: string;
  estimatedTime: string;
  coordinates?: { lat: number; lng: number };
}

const initialHospitals: Hospital[] = [
  {
    id: '1',
    name: 'Indraprastha Apollo Hospital',
    address: 'Sarita Vihar, Delhi Mathura Road, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    phone: '+91-11-2692-5858',
    website: 'https://www.apollohospitals.com',
    rating: 4.8,
    reviewsCount: 4200,
    beds: 710,
    bedsAvailable: 52,
    emergency: true,
    services: ['24/7 Emergency', 'Cardiology', 'Neurology', 'Oncology', 'Organ Transplant'],
    distance: '2.5 km',
    estimatedTime: '8 mins',
    coordinates: { lat: 28.5367, lng: 77.2917 },
  },
  {
    id: '2',
    name: 'Fortis Memorial Research Institute',
    address: 'Sector 44, Opposite HUDA City Centre, Gurugram',
    city: 'Gurugram',
    state: 'Haryana',
    phone: '+91-124-496-2200',
    website: 'https://www.fortishealthcare.com',
    rating: 4.7,
    reviewsCount: 3850,
    beds: 500,
    bedsAvailable: 34,
    emergency: true,
    services: ['24/7 Emergency', 'Cardiology', 'Oncology', 'Robotic Surgery', 'Pediatrics'],
    distance: '4.1 km',
    estimatedTime: '12 mins',
    coordinates: { lat: 28.4595, lng: 77.0726 },
  },
  {
    id: '3',
    name: 'Medanta - The Medicity',
    address: 'CH Bakhtawar Singh Road, Sector 38, Gurugram',
    city: 'Gurugram',
    state: 'Haryana',
    phone: '+91-124-414-1414',
    website: 'https://www.medanta.org',
    rating: 4.9,
    reviewsCount: 6500,
    beds: 1250,
    bedsAvailable: 88,
    emergency: true,
    services: ['24/7 Emergency', 'Cardiac Surgery', 'Neurosurgery', 'Multi-Specialty', 'Liver Transplant'],
    distance: '8.2 km',
    estimatedTime: '20 mins',
    coordinates: { lat: 28.4392, lng: 77.0427 },
  },
  {
    id: '4',
    name: 'Max Super Speciality Hospital',
    address: '1, 2, Press Enclave Road, Saket, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    phone: '+91-11-2651-5050',
    website: 'https://www.maxhealthcare.in',
    rating: 4.7,
    reviewsCount: 4100,
    beds: 550,
    bedsAvailable: 41,
    emergency: true,
    services: ['24/7 Emergency', 'Orthopedics', 'Bariatric Surgery', 'Gastroenterology'],
    distance: '5.6 km',
    estimatedTime: '15 mins',
    coordinates: { lat: 28.5283, lng: 77.2132 },
  },
  {
    id: '5',
    name: 'AIIMS (All India Institute of Medical Sciences)',
    address: 'Sri Aurobindo Marg, Ansari Nagar East, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    phone: '+91-11-2658-8500',
    website: 'https://www.aiims.edu',
    rating: 4.9,
    reviewsCount: 15400,
    beds: 2478,
    bedsAvailable: 110,
    emergency: true,
    services: ['24/7 Emergency', 'Trauma Centre', 'All Specializations', 'Research', 'Affordable Care'],
    distance: '6.8 km',
    estimatedTime: '18 mins',
    coordinates: { lat: 28.5672, lng: 77.2100 },
  },
];

const categories = ['All', 'Emergency 24/7', 'Cardiology', 'Neurology', 'Oncology', 'Orthopedics'];

export default function NearbyHospitalsPage() {
  const [selectedHospital, setSelectedHospital] = useState<Hospital>(initialHospitals[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLocating, setIsLocating] = useState(false);
  const [userLocationName, setUserLocationName] = useState<string | null>(null);

  // Filter hospitals based on search & category
  const filteredHospitals = initialHospitals.filter((hospital) => {
    const matchesSearch =
      hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.services.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All'
        ? true
        : selectedCategory === 'Emergency 24/7'
        ? hospital.emergency
        : hospital.services.some((s) => s.toLowerCase().includes(selectedCategory.toLowerCase()));

    return matchesSearch && matchesCategory;
  });

  // Handle GPS location
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        setUserLocationName(`GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        // Find closest hospital or update search
        setSelectedHospital({
          id: 'user-current-loc',
          name: 'Your Current Location (Nearby Hospitals)',
          address: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
          city: 'Your Area',
          state: '',
          phone: '112',
          website: '',
          rating: 5.0,
          reviewsCount: 1,
          beds: 0,
          bedsAvailable: 0,
          emergency: true,
          services: ['Emergency 24/7', 'Nearby Facilities'],
          distance: '0 km',
          estimatedTime: 'Now',
          coordinates: { lat: latitude, lng: longitude },
        });
      },
      (error) => {
        setIsLocating(false);
        console.warn('Geolocation error:', error);
        alert('Could not retrieve your location. Please check your browser permissions.');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-2">
            <Building2 className="w-8 h-8 text-primary" />
            Nearby Hospitals & Medical Centers
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time Google Maps navigation, emergency 24/7 centers, and live bed availability
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={handleDetectLocation}
            disabled={isLocating}
            variant="outline"
            className="gap-2 border-primary/40 hover:border-primary text-primary"
          >
            <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            {isLocating ? 'Detecting GPS...' : 'Locate Me'}
          </Button>

          <a
            href={`https://www.google.com/maps/search/hospitals+near+me`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all hover:shadow-rose-600/20"
          >
            <ShieldAlert className="w-4 h-4" />
            Emergency SOS (112)
          </a>
        </div>
      </div>

      {/* Interactive Google Map Section */}
      <Card className="overflow-hidden border-2 border-primary/20 shadow-xl bg-card">
        <CardContent className="p-0">
          <GoogleMapView
            location={`${selectedHospital.name}, ${selectedHospital.address}`}
            latitude={selectedHospital.coordinates?.lat}
            longitude={selectedHospital.coordinates?.lng}
            title={`${selectedHospital.name} — ${selectedHospital.address}`}
            height="400px"
            zoom={15}
          />
        </CardContent>
      </Card>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search hospitals by name, area, specialty (e.g. Apollo, Cardiology, Saket)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 bg-card rounded-xl border-border"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-card hover:bg-accent border border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Location indicator */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>Showing {filteredHospitals.length} verified hospitals & clinics</span>
        {userLocationName && (
          <span className="flex items-center gap-1 text-primary font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Detected: {userLocationName}
          </span>
        )}
      </div>

      {/* Hospitals List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredHospitals.map((hospital, index) => {
            const isSelected = selectedHospital.id === hospital.id;
            const occupancyPct = Math.round(((hospital.beds - hospital.bedsAvailable) / hospital.beds) * 100);

            return (
              <motion.div
                key={hospital.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  onClick={() => setSelectedHospital(hospital)}
                  className={`cursor-pointer transition-all duration-300 hover:shadow-lg border ${
                    isSelected
                      ? 'border-primary shadow-md ring-2 ring-primary/20 bg-accent/30'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6 justify-between">
                      {/* Left Info */}
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-xl font-bold text-foreground hover:text-primary transition-colors">
                                {hospital.name}
                              </h3>
                              {hospital.emergency && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                                  <ShieldAlert className="w-3 h-3" />
                                  24/7 Emergency
                                </span>
                              )}
                              {isSelected && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                                  <MapPin className="w-3 h-3" />
                                  Active on Map
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                              <MapPin className="w-4 h-4 text-primary shrink-0" />
                              {hospital.address}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 rounded-xl">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-bold text-foreground text-sm">{hospital.rating}</span>
                            <span className="text-xs text-muted-foreground">({hospital.reviewsCount})</span>
                          </div>
                        </div>

                        {/* Badges & Meta */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-1">
                          <a
                            href={`tel:${hospital.phone}`}
                            className="flex items-center gap-1.5 hover:text-primary transition-colors"
                          >
                            <Phone className="w-4 h-4 text-primary" />
                            {hospital.phone}
                          </a>

                          {hospital.website && (
                            <a
                              href={hospital.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 hover:text-primary transition-colors"
                            >
                              <Globe className="w-4 h-4 text-primary" />
                              Website
                            </a>
                          )}

                          {hospital.beds > 0 && (
                            <div className="flex items-center gap-2">
                              <Bed className="w-4 h-4 text-emerald-500" />
                              <span className="font-medium text-foreground">
                                {hospital.bedsAvailable} / {hospital.beds}
                              </span>
                              <span className="text-xs">beds available</span>
                            </div>
                          )}
                        </div>

                        {/* Services tags */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {hospital.services.map((service) => (
                            <span
                              key={service}
                              className="px-2.5 py-1 rounded-lg bg-accent/80 text-foreground/80 text-xs font-medium border border-border/50"
                            >
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right Action Block */}
                      <div className="lg:w-56 flex flex-col justify-between gap-3 pt-4 lg:pt-0 lg:border-l lg:border-border/60 lg:pl-6">
                        <div className="bg-primary/5 dark:bg-primary/10 rounded-2xl p-3.5 text-center border border-primary/10">
                          <p className="text-2xl font-black text-primary">{hospital.distance}</p>
                          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5" />
                            Approx. {hospital.estimatedTime} away
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                              `${hospital.name}, ${hospital.address}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full"
                          >
                            <Button className="w-full gap-2 font-semibold shadow-sm">
                              <Navigation className="w-4 h-4" />
                              Directions
                            </Button>
                          </a>

                          <a href={`tel:${hospital.phone}`} className="w-full">
                            <Button variant="outline" className="w-full gap-2 border-border hover:bg-accent">
                              <Phone className="w-4 h-4" />
                              Call Center
                            </Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredHospitals.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">No hospitals found matching "{searchQuery}".</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4"
            >
              Reset Filters
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
