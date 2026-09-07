import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Bot,
  Shield,
  Globe,
  Calendar,
  FileText,
  ArrowRight,
  CheckCircle2,
  Stethoscope,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: Bot,
    title: 'AI Consultation',
    description: 'Talk to our AI doctor in your language. Get instant health assessments powered by advanced AI.',
  },
  {
    icon: Stethoscope,
    title: 'Expert Doctors',
    description: 'Connect with verified specialists across India. Book video or in-person consultations.',
  },
  {
    icon: Globe,
    title: '10+ Languages',
    description: 'Communicate in English, Hindi, Tamil, Telugu, and more. Auto-translation included.',
  },
  {
    icon: Shield,
    title: 'ABHA Integrated',
    description: 'Link your ABHA Health ID for seamless health record management across providers.',
  },
  {
    icon: Calendar,
    title: 'Easy Booking',
    description: 'Schedule appointments with your preferred doctors. Get reminders and join with one click.',
  },
  {
    icon: FileText,
    title: 'Medical Records',
    description: 'All your health records in one place. Timeline view with PDF download.',
  },
];

const stats = [
  { value: '50K+', label: 'Active Users' },
  { value: '500+', label: 'Verified Doctors' },
  { value: '10+', label: 'Languages' },
  { value: '24/7', label: 'AI Support' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-brand-primary" />
            <span className="font-display font-bold text-2xl gradient-text">CuraAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="gradient">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-primary/10 text-brand-primary text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                AI-Powered Healthcare
              </div>
              <h1 className="text-4xl lg:text-6xl font-display font-bold leading-tight mb-6">
                Your Health, <br />
                <span className="gradient-text">Reimagined with AI</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl">
                Experience the future of healthcare. Get instant AI health assessments,
                book appointments with top doctors, and manage your medical records — all
                in your language.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register">
                  <Button size="xl" variant="gradient" className="gap-2">
                    Start Free Consultation
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="xl" variant="outline">
                    I have an account
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-secondary" />
                  No credit card required
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-secondary" />
                  ABHA integrated
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <div className="relative aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 hero-gradient rounded-3xl opacity-20 blur-3xl"></div>
                <div className="relative bg-card border border-border/50 rounded-3xl p-8 shadow-2xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl hero-gradient flex items-center justify-center">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">CuraAI Assistant</h3>
                      <p className="text-xs text-muted-foreground">Always here to help</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-accent/50 rounded-2xl p-4">
                      <p className="text-sm">Hello! I'm your AI health assistant. How can I help you today?</p>
                    </div>
                    <div className="bg-brand-primary/10 rounded-2xl p-4 ml-8">
                      <p className="text-sm">I have fever and cough for 3 days</p>
                    </div>
                    <div className="bg-accent/50 rounded-2xl p-4">
                      <p className="text-sm">I understand. Let me ask a few questions to help you better. How old are you?</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-6 bg-card border-y border-border/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl lg:text-4xl font-display font-bold gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-display font-bold mb-4">
              Everything you need for <span className="gradient-text">better health</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A complete healthcare platform with AI, doctors, and your medical records.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-premium p-8 group hover:-translate-y-1 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl hero-gradient p-12 text-center">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative">
              <MessageCircle className="w-16 h-16 mx-auto mb-6 text-white" />
              <h2 className="text-3xl lg:text-4xl font-display font-bold text-white mb-4">
                Ready to experience better healthcare?
              </h2>
              <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
                Join thousands of users who trust CuraAI for their healthcare needs.
                Get started in less than 2 minutes.
              </p>
              <Link to="/register">
                <Button size="xl" variant="secondary" className="gap-2">
                  Create Free Account
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border/50">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2026 CuraAI. All rights reserved. Built with care for better healthcare.</p>
        </div>
      </footer>
    </div>
  );
}
