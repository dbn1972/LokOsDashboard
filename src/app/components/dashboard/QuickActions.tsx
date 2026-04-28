import { motion } from 'motion/react';
import { Download, FileText, Share2, Settings, Bell } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

export function QuickActions() {
  const actions = [
    { icon: Download, label: 'Export Report', color: 'from-[#3b82f6] to-[#2563eb]' },
    { icon: FileText, label: 'View Details', color: 'from-[#10b981] to-[#059669]' },
    { icon: Share2, label: 'Share', color: 'from-[#f59e0b] to-[#d97706]' },
    { icon: Settings, label: 'Settings', color: 'from-[#6366f1] to-[#4f46e5]' },
  ];

  return (
    <Card className="h-full p-5 shadow-lg border-0 bg-gradient-to-br from-white to-gray-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Quick Actions</h3>
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
          <Bell className="w-4 h-4 text-muted-foreground cursor-pointer" />
        </motion.div>
      </div>

      <div className="space-y-2">
        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              variant="ghost"
              className="w-full justify-start group hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all"
            >
              <div className={`p-2 rounded-lg bg-gradient-to-br ${action.color} text-white mr-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
