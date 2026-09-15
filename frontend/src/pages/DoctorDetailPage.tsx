import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, MapPin, Clock, Award, Languages as LanguagesIcon, Video, Building2, ArrowLeft, Calendar, MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { doctorService } from '@/services/doctorService';
import { GoogleMapView } from '@/components/shared/GoogleMapView';

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: doctor, isLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: () => doctorService.getDoctorById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-64 bg-accent rounded-2xl" />
        <div className="h-32 bg-accent rounded-2xl" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Doctor not found.</p>
        <Link to="/doctors" className="text-primary hover:underline">Back to doctors</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back
      </Button>

      {/* Doctor Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-4xl font-bold">
                {doctor.user?.name?.charAt(0) || 'D'}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-display font-bold mb-2">{doctor.user?.name}</h1>
                <p className="text-muted-foreground mb-4">{doctor.specialization.replace(/_/g, ' ')}</p>

                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold">{Number(doctor.rating).toFixed(1)}</span>
                    <span className="text-muted-foreground">({doctor.totalReviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-4 h-4" />
                    {doctor.hospitalName}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {doctor.yearsOfExperience} years exp.
                  </div>
                </div>

                {doctor.bio && (
                  <p className="text-muted-foreground mb-4">{doctor.bio}</p>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  {doctor.languages.map((lang) => (
                    <span key={lang} className="px-3 py-1 rounded-full bg-accent text-sm">
                      {lang.toUpperCase()}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button size="lg" variant="gradient" className="gap-2">
                    <Calendar className="w-4 h-4" />
                    Book Appointment
                  </Button>
                  <Button size="lg" variant="outline" className="gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Send Message
                  </Button>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm text-muted-foreground">Consultation Fee</p>
                <p className="text-3xl font-bold text-primary">₹{Number(doctor.fees)}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${doctor.availabilityStatus === 'AVAILABLE' ? 'bg-green-500' : 'bg-yellow-500'} mr-1`}></span>
                  {doctor.availabilityStatus}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Details */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Qualifications
            </h2>
            <p className="text-muted-foreground">{doctor.qualifications || 'Not specified'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <LanguagesIcon className="w-5 h-5" />
              Specializations & Services
            </h2>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {doctor.specialization.replace(/_/g, ' ')}
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Video className="w-4 h-4" />
                {doctor.consultationType.replace(/_/g, ' ')} consultation
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Hospital Location on Google Maps */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-500" />
              Hospital / Clinic Location
            </h2>
            <span className="text-sm text-muted-foreground">{doctor.hospitalName}</span>
          </div>
          <GoogleMapView
            location={`${doctor.hospitalName}, Delhi NCR`}
            title={`${doctor.user?.name}'s Clinic at ${doctor.hospitalName}`}
            height="300px"
          />
        </CardContent>
      </Card>
    </div>
  );
}
