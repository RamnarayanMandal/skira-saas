import { BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { type SMSTemplateStats, type SMSTemplate } from '@/services/smsTemplateService';
import { useTheme } from 'next-themes';

interface SmsStatsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  template: SMSTemplate | null;
  stats: SMSTemplateStats | null;
}

export function SmsStatsDialog({ isOpen, onClose, template, stats }: SmsStatsDialogProps) {
  const { theme } = useTheme();
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`
          max-w-2xl max-h-[90vh] flex flex-col 
          ${theme === 'dark' ? 'bg-gray-900 border-blue-700' : 'bg-white border-blue-200'}
          shadow-2xl rounded-xl
        `}
      >
        <DialogHeader className="text-center pb-6 border-b border-border dark:border-border">
          <DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground flex items-center justify-center gap-2">
            <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            Template Statistics
          </DialogTitle>
          <DialogDescription className="text-muted-foreground dark:text-muted-foreground text-base">
            Statistics for {template?.name}
          </DialogDescription>
        </DialogHeader>

        {stats && (
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-background dark:bg-card border border-border dark:border-border shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Total Sent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalSent}</div>
                </CardContent>
              </Card>
              <Card className="bg-background dark:bg-card border border-border dark:border-border shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Delivered</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.delivered}</div>
                </CardContent>
              </Card>
              <Card className="bg-background dark:bg-card border border-border dark:border-border shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Failed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.failed}</div>
                </CardContent>
              </Card>
              <Card className="bg-background dark:bg-card border border-border dark:border-border shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Delivery Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.deliveryRate}%</div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <DialogFooter className="pt-6 border-t border-border dark:border-border bg-background dark:bg-card">
          <Button
            onClick={onClose}
            className="h-12 px-8 text-base font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-500 dark:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-700 shadow-lg"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
