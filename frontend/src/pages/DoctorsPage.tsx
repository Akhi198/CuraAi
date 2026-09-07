import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Star, MapPin, Video, Building2, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { doctorService } from '@/services/doctorService';
import type { Doctor } from '@/types';

const specializations = [
  'All',
  'GENERAL_PRACTITIONER',
  'CARDIOLOGIST',
  'NEUROLOGIST',
  'PULMONOLOGIST',
  'DERMATOLOGIST',
];

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const specialization = searchParams.get('specialization') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', specialization],
    queryFn: () => doctorService.getDoctors({ specialization: specialization || undefined }),
  });

  const handleSpecializationClick = (spec: string) => {
    if (spec === 'All') {
      searchParams.delete('specialization');
    } else {
      searchParams.set('specialization', spec);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Find Doctors</h1>
        <p className="text-muted-foreground">Book appointments with verified specialists</p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search doctors by name, hospital..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="w-4 h-4" />
          Filters
        </Button>
      </div>

      {/* Specializations */}
      <div className="flex flex-wrap gap-2">
        {specializations.map((spec) => (
          <button
            key={spec}
            onClick={() => handleSpecializationClick(spec)}
            className={`px-4 py-2 rounded-full text-sm transition-colors ${
              (spec === 'All' && !specialization) || specialization === spec
                ? 'bg-primary text-white'
                : 'bg-accent hover:bg-accent/80'
            }`}
          >
            {spec.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Doctors Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-accent" />
                  <div className="flex-1">
                    <div className="h-5 bg-accent rounded w-3/4 mb-2" />
                    <div className="h-4 bg-accent rounded w-1/2 mb-4" />
                    <div className="h-4 bg-accent rounded w-full" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.data.map((doctor: Doctor, i: number) => (
            <motion.div
              key={doctor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <Link to={`/doctors/${doctor.id}`}>
                <Card className="hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-xl font-bold">
                        {doctor.user?.name?.charAt(0) || 'D'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{doctor.user?.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {doctor.specialization.replace(/_/g, ' ')}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{Number(doctor.rating).toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">
                            ({doctor.totalReviews} reviews)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Building2 className="w-4 h-4" />
                        {doctor.hospitalName}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {doctor.yearsOfExperience} years exp.
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Video className="w-4 h-4" />
                        {doctor.consultationType.replace(/_/g, ' ')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <div>
                        <span className="text-2xl font-bold text-primary">₹{Number(doctor.fees)}</span>
                        <span className="text-sm text-muted-foreground">/consultation</span>
                      </div>
                      <Button size="sm">Book Now</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {data?.data.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No doctors found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
