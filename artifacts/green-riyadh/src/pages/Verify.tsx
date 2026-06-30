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
import { BadgeCheck, CheckCircle, XCircle, Clock, MapPin, Map as MapIcon, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

const i18n = {
  en: {
    title: "Verification Center",
    desc: "Review and verify citizen tree planting submissions",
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
    desc: "مراجعة والتحقق من طلبات التشجير المقدمة من المواطنين",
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
        toast({ 
          title: actionType === 'approve' ? t.successApprove : t.successReject,
          variant: "default"
        });
        setActionType(null);
        setSelectedSub(null);
        // Invalidate list queries
        queryClient.invalidateQueries({ queryKey: ['/api/submissions'] });
      }
    });
  };

  const getDirectionsUrl = (lat: number, lng: number) => {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 text-primary">
            <BadgeCheck className="w-8 h-8" />
            {t.title}
          </h1>
          <p className="text-muted-foreground">{t.desc}</p>
        </div>
        
        <Tabs value={status} onValueChange={(v) => setStatus(v as ListSubmissionsStatus)} className="w-full md:w-[400px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-500/10 data-[state=active]:text-yellow-700 dark:data-[state=active]:text-yellow-400">
              <Clock className="w-4 h-4 mr-2" /> {t.pending}
            </TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-green-500/10 data-[state=active]:text-green-700 dark:data-[state=active]:text-green-400">
              <CheckCircle className="w-4 h-4 mr-2" /> {t.approved}
            </TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-red-500/10 data-[state=active]:text-red-700 dark:data-[state=active]:text-red-400">
              <XCircle className="w-4 h-4 mr-2" /> {t.rejected}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-6">
        {isLoading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}

        {!isLoading && submissionsData?.submissions.length === 0 && (
          <div className="text-center py-16 bg-muted/20 border border-dashed border-border rounded-xl">
            <BadgeCheck className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-20" />
            <h3 className="text-lg font-medium text-muted-foreground">
              {status === 'pending' ? t.emptyQueue : t.noSubs}
            </h3>
          </div>
        )}

        {submissionsData?.submissions.map((sub) => (
          <Card key={sub.id} className="overflow-hidden border-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row">
              {/* Photo Area */}
              <div className="w-full md:w-[300px] h-[250px] md:h-auto bg-black shrink-0 relative group">
                <img src={sub.photoUrl} alt="Tree" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/60 text-white text-xs backdrop-blur-sm border border-white/20">
                  ID: #{sub.id}
                </div>
              </div>
              
              {/* Content Area */}
              <div className="flex-grow p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        {lang === 'ar' ? sub.locationNameAr || sub.locationName : sub.locationName}
                      </h3>
                      <p className="text-muted-foreground mt-1 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {lang === 'ar' ? sub.userNameAr || sub.userName : sub.userName}
                        <span className="mx-2">•</span>
                        {lang === 'ar' ? sub.districtName : sub.districtName}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(sub.createdAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true })}
                    </span>
                  </div>

                  {sub.notes && (
                    <div className="bg-muted/50 p-3 rounded-md border border-border/50 text-sm italic text-muted-foreground mb-4">
                      "{sub.notes}"
                    </div>
                  )}

                  {sub.status !== 'pending' && (
                    <div className="mt-4 flex flex-col gap-2 bg-muted/20 p-4 rounded-md border border-border">
                      <div className="flex items-center gap-2 font-medium">
                        {sub.status === 'approved' ? (
                          <><CheckCircle className="w-4 h-4 text-green-500" /> {t.approved} by {sub.verifierName}</>
                        ) : (
                          <><XCircle className="w-4 h-4 text-red-500" /> {t.rejected} by {sub.verifierName}</>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Verified {sub.verifiedAt ? formatDistanceToNow(new Date(sub.verifiedAt), { locale: lang === 'ar' ? arSA : enUS, addSuffix: true }) : ''}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {sub.status === 'pending' && (
                  <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border">
                    <Button 
                      onClick={() => handleActionClick(sub, 'approve')}
                      className="bg-green-600 hover:bg-green-700 text-white flex-1"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {t.approve}
                    </Button>
                    <Button 
                      onClick={() => handleActionClick(sub, 'reject')}
                      variant="outline" 
                      className="border-red-200 hover:bg-red-50 text-red-600 dark:border-red-900 dark:hover:bg-red-900/20 dark:text-red-400 flex-1"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      {t.reject}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={!!actionType} onOpenChange={(open) => !open && setActionType(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className={actionType === 'approve' ? "text-green-600" : "text-red-600"}>
              {actionType === 'approve' ? t.approveTitle : t.rejectTitle}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'approve' ? t.approveDesc : t.rejectDesc}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="notes">{t.notes}</Label>
            <Textarea 
              id="notes" 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              placeholder={actionType === 'reject' ? "Required: Why is this being rejected?" : "Optional notes"}
              className="mt-2 min-h-[100px]"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setActionType(null)}>{t.cancel}</Button>
            <Button 
              onClick={handleConfirm}
              disabled={actionType === 'reject' && notes.trim() === '' || verdictMutation.isPending}
              className={actionType === 'approve' ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
            >
              {verdictMutation.isPending ? "..." : (actionType === 'approve' ? t.confirmApprove : t.confirmReject)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}