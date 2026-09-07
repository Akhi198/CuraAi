import { motion } from 'framer-motion';
import { MapPin, Phone, Globe, Navigation, Star, Clock, Building2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const hospitals = [
  {
    id: '1',
    name: 'Apollo Hospital',
    address: 'Sarita Vihar, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    phone: '+91-11-2692-5858',
    website: 'https://www.apollohospitals.com',
    rating: 4.7,
    beds: 700,
    bedsAvailable: 45,
    services: ['Cardiology', 'Neurology', 'Oncology', 'Orthopedics'],
    distance: '2.5 km',
    estimatedTime: '8 mins',
  },
  {
    id: '2',
    name: 'Fortis Hospital',
    address: 'Vasant Kunj, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    phone: '+91-11-4277-6222',
    website: 'https://www.fortishealthcare.com',
    rating: 4.6,
    beds: 500,
    bedsAvailable: 30,
    services: ['Cardiology', 'Oncology', 'Neurology'],
    distance: '4.1 km',
    estimatedTime: '12 mins',
  },
  {
    id: '3',
    name: 'Medanta Hospital',
    address: 'Sector 38, Gurugram',
    city: 'Gurugram',
    state: 'Haryana',
    phone: '+91-124-414-1414',
    website: 'https://www.medanta.org',
    rating: 4.8,
    beds: 1250,
    bedsAvailable: 75,
    services: ['Multi-Specialty', 'Cardiac Surgery', 'Neurosurgery'],
    distance: '8.2 km',
    estimatedTime: '20 mins',
  },
];

export default function NearbyHospitalsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Nearby Hospitals</h1>
        <p className="text-muted-foreground">Find hospitals and clinics near you</p>
      </div>

      {/* Map Placeholder */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="h-64 bg-gradient-to-br from-blue-100 to-green-100 dark:from-blue-900/20 dark:to-green-900/20 flex items-center justify-center relative">
            <div className="absolute inset-0 opacity-30">
              <svg width="100%" height="100%">
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>
            <div className="text-center">
              <MapPin className="w-12 h-12 text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Map View</p>
              <p className="text-xs text-muted-foreground">Google Maps integration ready</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hospitals List */}
      <div className="space-y-4">
        {hospitals.map((hospital, i) => (
          <motion.div
            key={hospital.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold">{hospital.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4" />
                          {hospital.address}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-medium">{hospital.rating}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        {hospital.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        {hospital.bedsAvailable}/{hospital.beds} beds available
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {hospital.services.map((service) => (
                        <span key={service} className="px-3 py-1 rounded-full bg-accent text-sm">
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:w-48 flex flex-col gap-3">
                    <div className="bg-accent/50 rounded-2xl p-4 text-center">
                      <p className="text-2xl font-bold text-primary">{hospital.distance}</p>
                      <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                        <Clock className="w-3 h-3" />
                        {hospital.estimatedTime}
                      </p>
                    </div>
                    <Button className="gap-2">
                      <Navigation className="w-4 h-4" />
                      Navigate
                    </Button>
                    <Button variant="outline" className="gap-2">
                      <Phone className="w-4 h-4" />
                      Call
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
