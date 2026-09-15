import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bot,
  Calendar,
  FileText,
  ArrowRight,
  Clock,
  TrendingUp,
  Activity,
  Shield,
  Stethoscope,
  Mic,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

const quickActions = [
  {
    icon: Mic,
    title: 'Hume Voice Doctor',
    description: 'Voice disease prediction & triage',
    link: '/ai-consultation?mode=voice',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    icon: Calendar,
    title: 'Book Appointment',
    description: 'Schedule with doctors',
    link: '/doctors',
    color: 'text-brand-secondary',
    bgColor: 'bg-brand-secondary/10',
  },
  {
    icon: FileText,
    title: 'Medical Records',
    description: 'View your history',
    link: '/medical-records',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100 dark:bg-purple-900/20',
  },
  {
    icon: Shield,
    title: 'ABHA Health ID',
    description: 'Manage your health ID',
    link: '/abha',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100 dark:bg-orange-900/20',
  },
];

const stats = [
  { label: 'Consultations', value: '12', icon: Activity, trend: '+2 this month' },
  { label: 'Appointments', value: '3', icon: Calendar, trend: '1 upcoming' },
  { label: 'Records', value: '28', icon: FileText, trend: 'Last: 2 days ago' },
  { label: 'Health Score', value: '85', icon: TrendingUp, trend: '↑ 5% improvement' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-display font-bold mb-2">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your health activity
        </p>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, i) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <Link to={action.link}>
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-2xl ${action.bgColor} ${action.color} flex items-center justify-center mb-4`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold mb-1">{action.title}</h3>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground mb-2">{stat.label}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {stat.trend}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity & AI Assistant CTA */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Recent Activity</h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/medical-records">View all</Link>
                </Button>
              </div>
              <div className="space-y-4">
                {[
                  { title: 'AI Consultation', desc: 'Symptom check for fever', time: '2 hours ago' },
                  { title: 'Appointment', desc: 'With Dr. Sharma', time: 'Yesterday' },
                  { title: 'Lab Report', desc: 'Blood test results', time: '3 days ago' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-3 rounded-xl hover:bg-accent/50 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Assistant CTA */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="hero-gradient border-0 h-full">
            <CardContent className="p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Mic className="w-7 h-7" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-sm flex items-center gap-1.5 border border-white/30">
                    <Sparkles className="w-3 h-3" /> Hume EVI Powered
                  </span>
                </div>
                <h2 className="text-2xl font-bold mb-2">Hume Voice AI Doctor</h2>
                <p className="text-white/90 mb-6">
                  Speak naturally to our empathic AI doctor. Get real-time voice responses,
                  instant symptom tracking, disease probability predictions, and doctor referrals.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/ai-consultation?mode=voice">
                    <Button variant="secondary" size="lg" className="gap-2 shadow-lg">
                      <Mic className="w-4 h-4 text-primary" />
                      Start Voice Consultation
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/ai-consultation?mode=chat">
                    <Button variant="outline" size="lg" className="bg-white/10 hover:bg-white/20 text-white border-white/30">
                      Text Chat
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Find Doctors */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold">Find Specialists</h2>
                <p className="text-sm text-muted-foreground">Book appointments with top doctors</p>
              </div>
              <Link to="/doctors">
                <Button variant="outline" size="sm" className="gap-2">
                  View all <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { name: 'General Physician', icon: Stethoscope },
                { name: 'Cardiologist', icon: Activity },
                { name: 'Dermatologist', icon: Shield },
              ].map((spec, i) => (
                <Link
                  key={spec.name}
                  to={`/doctors?specialization=${spec.name.toUpperCase().replace(' ', '_')}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <spec.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-medium">{spec.name}</p>
                    <p className="text-sm text-muted-foreground">Find doctors</p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
