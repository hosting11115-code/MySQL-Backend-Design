import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { useBatches } from "@/hooks/use-masters";
import { useAttendance, useMarkAttendance } from "@/hooks/use-attendance";
import { useStudents } from "@/hooks/use-students";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Attendance() {
  const [selectedBatchId, setSelectedBatchId] = useState<string>();
  const [date, setDate] = useState<Date>(new Date());
  const { toast } = useToast();

  const { data: batches } = useBatches();
  // Fetch ALL students for the selected batch to display the list
  const { data: students, isLoading: isLoadingStudents } = useStudents({ 
    batchId: selectedBatchId ? Number(selectedBatchId) : undefined 
  });
  
  // Fetch existing attendance records for this date/batch
  const { data: attendanceRecords } = useAttendance(
    selectedBatchId ? Number(selectedBatchId) : undefined,
    date ? format(date, "yyyy-MM-dd") : undefined
  );

  const markMutation = useMarkAttendance();

  const handleMark = (studentId: number, status: "Present" | "Absent") => {
    if (!selectedBatchId || !date) return;

    markMutation.mutate({
      studentId,
      batchId: Number(selectedBatchId),
      date: format(date, "yyyy-MM-dd"),
      status,
    }, {
      onSuccess: () => {
        toast({ title: "Marked", description: `Student marked as ${status}` });
      },
      onError: () => {
        toast({ title: "Error", description: "Could not mark attendance", variant: "destructive" });
      }
    });
  };

  const getStatus = (studentId: number) => {
    return attendanceRecords?.find(a => a.studentId === studentId)?.status;
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <Header title="Attendance" description="Track daily student attendance" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader><CardTitle className="text-lg">1. Select Batch</CardTitle></CardHeader>
            <CardContent>
              <Select onValueChange={setSelectedBatchId} value={selectedBatchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a batch" />
                </SelectTrigger>
                <SelectContent>
                  {batches?.map(b => (
                    <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">2. Select Date</CardTitle></CardHeader>
            <CardContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader><CardTitle className="text-lg text-primary">Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {attendanceRecords?.filter(a => a.status === "Present").length || 0}
                <span className="text-sm font-normal text-muted-foreground ml-2">Present Today</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {selectedBatchId && (
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden animate-enter">
            <div className="p-4 border-b border-border bg-muted/30">
              <h3 className="font-semibold">Student List</h3>
            </div>
            {isLoadingStudents ? (
              <div className="p-8 text-center text-muted-foreground">Loading students...</div>
            ) : students?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No students in this batch.</div>
            ) : (
              <div className="divide-y divide-border">
                {students?.map((student) => {
                  const status = getStatus(student.id);
                  return (
                    <div key={student.id} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-xs text-muted-foreground">ID: {student.id}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant={status === "Present" ? "default" : "outline"}
                          className={cn(status === "Present" && "bg-green-600 hover:bg-green-700")}
                          onClick={() => handleMark(student.id, "Present")}
                          disabled={markMutation.isPending}
                        >
                          <Check className="w-4 h-4 mr-1" /> Present
                        </Button>
                        <Button 
                          size="sm" 
                          variant={status === "Absent" ? "destructive" : "outline"}
                          onClick={() => handleMark(student.id, "Absent")}
                          disabled={markMutation.isPending}
                        >
                          <X className="w-4 h-4 mr-1" /> Absent
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
