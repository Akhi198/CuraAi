import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar, Filter, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { medicalRecordService } from '@/services/medicalRecordService';

export default function MedicalRecordsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['medical-records'],
    queryFn: () => medicalRecordService.getRecords(),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Medical Records</h1>
          <p className="text-muted-foreground">Your complete health history in one place</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Add Record
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: data?.total || 0, icon: FileText },
          { label: 'Prescriptions', value: 0, icon: FileText },
          { label: 'Lab Reports', value: 0, icon: FileText },
          { label: 'Imaging', value: 0, icon: FileText },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <stat.icon className="w-8 h-8 text-primary mb-3" />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Records List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-accent rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No medical records yet</h3>
            <p className="text-muted-foreground mb-4">Your medical records will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {data?.data.map((record, i) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{record.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{record.description}</p>
                        <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(record.createdAt).toLocaleDateString()}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-accent text-xs">
                            {record.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
