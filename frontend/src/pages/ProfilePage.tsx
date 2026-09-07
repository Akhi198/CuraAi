import { useAuthStore } from '@/store/authStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, Mail, Phone, MapPin, Calendar, Shield } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your personal information</p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white text-3xl font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  {user?.role}
                </span>
                {user?.abhaId && (
                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                    ABHA Linked
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                <div className="flex items-center gap-3 mt-1 p-3 bg-accent/50 rounded-xl">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.name}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="flex items-center gap-3 mt-1 p-3 bg-accent/50 rounded-xl">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.email}</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
                <div className="flex items-center gap-3 mt-1 p-3 bg-accent/50 rounded-xl">
                  <Phone className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.phoneNumber || 'Not set'}</span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">ABHA ID</label>
                <div className="flex items-center gap-3 mt-1 p-3 bg-accent/50 rounded-xl">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  <span>{user?.abhaId || 'Not linked'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border/50 flex justify-end">
            <Button>Edit Profile</Button>
          </div>
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Account Information</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-accent/50 rounded-xl">
              <div>
                <p className="font-medium">Account Status</p>
                <p className="text-sm text-muted-foreground">{user?.accountStatus}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-medium">
                Active
              </span>
            </div>
            <div className="flex justify-between items-center p-4 bg-accent/50 rounded-xl">
              <div>
                <p className="font-medium">Member Since</p>
                <p className="text-sm text-muted-foreground">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
