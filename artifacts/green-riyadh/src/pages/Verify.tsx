import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { 
  useListSubmissions, 
  useVerdictSubmission,
  ListSubmissionsStatus,
  Submission
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ShieldCheck, CheckCircle, XCircle, Clock, MapPin, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const i18n = {
  en: {
    title: "Verification Center",
    desc: "Ensure quality and authenticity of citizen submissions.",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    approve: "Approve",
    reject: "Reject",
    approveTitle: "Approve Submission",
    rejectTitle: "Reject Submission",
    approveDesc: "This will award points to the citizen and update the district count.",
    rejectDesc: "Please provide a reason for rejecting this submission.",
    notes: "Notes / Reason",
    cancel: "Cancel",
    confirmApprove: "Confirm Approval",
    confirmReject: "Confirm Rejection",
    successApprove: "Submission approved successfully",
    successReject: "Submission rejected successfully",
    noSubs: "No submissions in this queue.",
    emptyQueue: "You're all caught up! The pending queue is empty.",
  },
  ar: {
    title: "مركز التحقق",
    desc: "ضمان جودة وموثوقية مشاركات المواطنين.",
    pending: "قيد الانتظار",
    approved: "مقبول",
    rejected: "مرفوض",
    approve: "قبول",
    reject: "رفض",
    approveTitle: "قبول الطلب",
    rejectTitle: "رفض الطلب",
    approveDesc: "سيؤدي هذا إلى منح نقاط للمواطن وتحديث عدد أشجار الحي.",
    rejectDesc: "يرجى تقديم سبب لرفض هذا الطلب.",
    notes: "ملاحظات / السبب",
    cancel: "إلغاء",
    confirmApprove: "تأكيد القبول",
    confirmReject: "تأكيد الرفض",
    successApprove: "تم قبول الطلب بنجاح",
    successReject: "تم رفض الطلب بنجاح",
    noSubs: "لا توجد طلبات في هذه القائمة.",
    emptyQueue: "لقد أنجزت عملك! قائمة الانتظار فارغة.",
  }
};

export default function Verify() {
  const { lang } = useAuth();
  const t = i18n[lang];
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [status, setStatus] = useState<ListSubmissionsStatus>('pending');
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [notes, setNotes] = useState("");

  const { data: submissionsData, isLoading } = useListSubmissions({ status, limit: 50 });
  const verdictMutation = useVerdictSubmission();

  const handleActionClick = (sub: Submission, action: 'approve' | 'reject') => {
    setSelectedSub(sub);
    setActionType(action);
    setNotes("");
  };

  const handleConfirm = () => {
    if (!selectedSub || !actionType) return;

    verdictMutation.mutate({
      id: selectedSub.id,
      data: {
        status: actionType === 'approve' ? 'approved' : 'rejected',
        notes: notes || undefined
      }
    }, {
      onSuccess: () => {
        toast({ title: actionType === 'approve' ? t.successApprove : t.successReject });
        setActionType(null);
        setSelectedSub(null);
        queryClient.invalidateQueries({ queryKey: ['/api/submissions'] });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary pt-12 pb-24 px-6 relative overflow-hidden border-b border-primary/20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-5xl relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-4">
                <ShieldCheck className="w-12 h-12 text-accent" />
                <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
                  {t.title}
                </h1>
              </div>
              <p className="text-xl text-white/80 font-light">{t.desc}</p>
            </motion.div>
            
            <Tabs value={status} onValueChange={(v) => setStatus(v as ListSubmissionsStatus)} className="w-full md:w-[400px]">
              <TabsList className="grid w-full grid-cols-3 h-14 rounded-2xl bg-white/15 backdrop-blur-md p-1.5 border border-white/20">
                <TabsTrigger value="pending" className="rounded-xl text-base text-white/90 data-[state=active]:bg-white data-[state=active]:text-primary">
                  {t.pending}
                </TabsTrigger>
                <TabsTrigger value="approved" className="rounded-xl text-base text-white/90 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                  {t.approved}
                </TabsTrigger>
                <TabsTrigger value="rejected" className="rounded-xl text-base text-white/90 data-[state=active]:bg-rose-500 data-[state=active]:text-white">
                  {t.rejected}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-5xl -mt-10 relative z-20 space-y-6">
        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        )}

        {!isLoading && submissionsData?.submissions.length === 0 && (
          <Card className="rounded-[2rem] border-none shadow-lg bg-card text-center py-24">
            <ShieldCheck className="w-20 h-20 mx-auto mb-6 text-muted-foreground/30" />
            <h3 className="text-xl font-display font-bold text-muted-foreground">
              {status === 'pending' ? t.emptyQueue : t.noSubs}
            </h3>
          </Card>
        )}

        <div className="columns-1 md:columns-2 gap-6 space-y-6">
          {submissionsData?.submissions.map((sub, idx) => (
            <motion.div 
              key={sub.id} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: idx * 0.05 }}
              className="break-inside-avoid"
            >
              <Card className="rounded-[2rem] border-none shadow-lg bg-card overflow-hidden hover:shadow-xl transition-shadow group">
                <div className="h-64 w-full bg-muted relative overflow-hidden">
                  <img src={sub.photoUrl} alt="Tree" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary/50 text-white text-xs font-bold backdrop-blur-md border border-white/20">
                    ID: #{sub.id}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-accent" />
                      {lang === 'ar' ? sub.locationNameAr || sub.locationName : sub.locationName}
                    </h3>
                    <p className="text-white/80 text-sm flex items-center gap-2">
                      <User className="w-3 h-3" />
                      {lang === 'ar' ? sub.userNameAr || sub.userName : sub.userName}
                    </p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {lang === 'ar' ? sub.districtName : sub.districtName}
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md font-medium">
                      {formatDistanceToNow(new Date(sub.createdAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true })}
                    </span>
                  </div>

                  {sub.notes && (
                    <div className="bg-muted/50 p-4 rounded-xl border border-border/50 text-sm text-foreground/80 mb-6 font-medium italic">
                      "{sub.notes}"
                    </div>
                  )}

                  {sub.status !== 'pending' && (
                    <div className="flex items-center gap-3 bg-muted/30 p-4 rounded-xl border border-border">
                      {sub.status === 'approved' ? (
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0"><CheckCircle className="w-5 h-5" /></div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-600 flex items-center justify-center shrink-0"><XCircle className="w-5 h-5" /></div>
                      )}
                      <div>
                        <div className="font-bold text-sm">
                          {sub.status === 'approved' ? t.approved : t.rejected} by {sub.verifierName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {sub.verifiedAt ? formatDistanceToNow(new Date(sub.verifiedAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true }) : ''}
                        </div>
                      </div>
                    </div>
                  )}

                  {sub.status === 'pending' && (
                    <div className="flex gap-3 pt-2">
                      <Button 
                        onClick={() => handleActionClick(sub, 'approve')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 h-12 rounded-xl text-base font-bold shadow-md shadow-emerald-600/20"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {t.approve}
                      </Button>
                      <Button 
                        onClick={() => handleActionClick(sub, 'reject')}
                        variant="outline" 
                        className="border-rose-200 hover:bg-rose-50 text-rose-600 dark:border-rose-900/50 dark:hover:bg-rose-900/20 dark:text-rose-400 flex-1 h-12 rounded-xl text-base font-bold"
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        {t.reject}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={!!actionType} onOpenChange={(open) => !open && setActionType(null)}>
        <DialogContent className="rounded-3xl p-8 max-w-md border-none shadow-2xl">
          <DialogHeader className="mb-6">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${actionType === 'approve' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
              {actionType === 'approve' ? <CheckCircle className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
            </div>
            <DialogTitle className={`font-display text-3xl ${actionType === 'approve' ? "text-emerald-600" : "text-rose-600"}`}>
              {actionType === 'approve' ? t.approveTitle : t.rejectTitle}
            </DialogTitle>
            <DialogDescription className="text-base mt-2">
              {actionType === 'approve' ? t.approveDesc : t.rejectDesc}
            </DialogDescription>
          </DialogHeader>
          
          <div className="mb-8">
            <Label htmlFor="notes" className="text-xs uppercase font-bold text-muted-foreground block mb-2">{t.notes}</Label>
            <Textarea 
              id="notes" 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              placeholder={actionType === 'reject' ? "Required: Why is this being rejected?" : "Optional notes"}
              className="min-h-[120px] rounded-xl bg-muted/50 border-transparent focus-visible:ring-primary/50 text-base p-4"
            />
          </div>

          <DialogFooter className="gap-3 sm:gap-0">
            <Button variant="ghost" onClick={() => setActionType(null)} className="h-12 rounded-xl font-bold">{t.cancel}</Button>
            <Button 
              onClick={handleConfirm}
              disabled={actionType === 'reject' && notes.trim() === '' || verdictMutation.isPending}
              className={`h-12 rounded-xl text-base font-bold ${actionType === 'approve' ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-rose-600 hover:bg-rose-700 text-white"}`}
            >
              {verdictMutation.isPending ? "..." : (actionType === 'approve' ? t.confirmApprove : t.confirmReject)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
