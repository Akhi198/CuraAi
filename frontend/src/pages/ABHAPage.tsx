import { motion } from 'framer-motion';
import { Shield, Link, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ABHAPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">ABHA Health ID</h1>
        <p className="text-muted-foreground">Manage your Ayushman Bharat Health Account</p>
      </div>

      {/* ABHA Not Linked */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="hero-gradient border-0">
          <CardContent className="p-8 text-white">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                <Shield className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold mb-2">Link Your ABHA Health ID</h2>
                <p className="text-white/90 mb-6">
                  Connect your ABHA Health ID to access and share your health records seamlessly
                  with healthcare providers across India.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Generate New ABHA ID
                  </Button>
                  <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white gap-2">
                    <Link className="w-4 h-4" />
                    Link Existing ID
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Benefits */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { icon: Shield, title: 'Unified Health Record', desc: 'All your health records in one place' },
          { icon: Link, title: 'Seamless Sharing', desc: 'Share records with doctors securely' },
          { icon: CheckCircle2, title: 'Consent Management', desc: 'You control who sees your data' },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Info Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <h3 className="font-semibold mb-2">What is ABHA?</h3>
              <p className="text-sm text-muted-foreground">
                ABHA (Ayushman Bharat Health Account) is a unique 14-digit health account number
                that allows you to access and share your health records digitally with consent.
                It enables seamless sharing of health data between healthcare providers.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
