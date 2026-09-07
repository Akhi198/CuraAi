import { useAppStore, SUPPORTED_LANGUAGES } from '@/store/appStore';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, Moon, Sun, Bell, Lock, HelpCircle } from 'lucide-react';

export default function SettingsPage() {
  const { theme, language, setTheme, setLanguage, toggleTheme } = useAppStore();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-bold">Settings</h1>
        <p className="text-muted-foreground">Customize your CuraAI experience</p>
      </div>

      {/* Theme */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            {theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            Appearance
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Theme</p>
              <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`px-4 py-2 rounded-xl ${theme === 'light' ? 'bg-primary text-white' : 'bg-accent'}`}
              >
                Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-4 py-2 rounded-xl ${theme === 'dark' ? 'bg-primary text-white' : 'bg-accent'}`}
              >
                Dark
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Language
          </h3>
          <div>
            <p className="font-medium mb-2">Preferred Language</p>
            <p className="text-sm text-muted-foreground mb-4">
              Content and AI responses will be in your selected language
            </p>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full md:w-72 h-11 px-4 rounded-xl border border-input bg-background text-sm"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notifications
          </h3>
          <div className="space-y-4">
            {[
              { title: 'Appointment Reminders', desc: 'Get notified before appointments' },
              { title: 'Medication Reminders', desc: 'Daily reminders for your medications' },
              { title: 'Health Tips', desc: 'Weekly health tips and articles' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-accent peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Security & Privacy
          </h3>
          <div className="space-y-3">
            <button className="w-full text-left p-3 rounded-xl hover:bg-accent/50 transition-colors">
              Change Password
            </button>
            <button className="w-full text-left p-3 rounded-xl hover:bg-accent/50 transition-colors">
              Two-Factor Authentication
            </button>
            <button className="w-full text-left p-3 rounded-xl hover:bg-accent/50 transition-colors text-destructive">
              Delete Account
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Help */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Help & Support
          </h3>
          <p className="text-sm text-muted-foreground mb-4">Need help? Contact our support team.</p>
          <button className="text-primary font-medium">Contact Support →</button>
        </CardContent>
      </Card>
    </div>
  );
}
