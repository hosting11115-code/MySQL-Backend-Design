import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePrograms, useBatches, useCities, useCreateProgram, useCreateBatch } from "@/hooks/use-masters";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Masters() {
  const { data: programs } = usePrograms();
  const { data: batches } = useBatches();
  
  const createProgram = useCreateProgram();
  const createBatch = useCreateBatch();
  const { toast } = useToast();

  const [newProgram, setNewProgram] = useState({ name: "", durationMonths: 6, baseFee: 0 });
  const [newBatch, setNewBatch] = useState({ name: "", programId: "", startDate: "", endDate: "", capacity: 30 });

  const handleCreateProgram = () => {
    createProgram.mutate(newProgram, {
      onSuccess: () => {
        toast({ title: "Success", description: "Program created" });
        setNewProgram({ name: "", durationMonths: 6, baseFee: 0 });
      }
    });
  };

  const handleCreateBatch = () => {
    createBatch.mutate({
      ...newBatch,
      programId: Number(newBatch.programId),
      capacity: Number(newBatch.capacity),
    }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Batch created" });
        setNewBatch({ name: "", programId: "", startDate: "", endDate: "", capacity: 30 });
      }
    });
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <Header title="Master Data" description="Configure programs, batches, and cities" />

        <Tabs defaultValue="programs" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="batches">Batches</TabsTrigger>
          </TabsList>

          <TabsContent value="programs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Existing Programs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {programs?.map(p => (
                      <div key={p.id} className="flex justify-between items-center p-4 rounded-lg bg-muted/30 border border-border">
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-sm text-muted-foreground">{p.durationMonths} Months • ${p.baseFee}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Create Program</CardTitle>
                  <CardDescription>Add a new course offering</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Program Name</Label>
                    <Input 
                      value={newProgram.name} 
                      onChange={(e) => setNewProgram({...newProgram, name: e.target.value})} 
                      placeholder="e.g. Full Stack Development"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Duration (Months)</Label>
                      <Input 
                        type="number"
                        value={newProgram.durationMonths}
                        onChange={(e) => setNewProgram({...newProgram, durationMonths: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Fee ($)</Label>
                      <Input 
                        type="number"
                        value={newProgram.baseFee}
                        onChange={(e) => setNewProgram({...newProgram, baseFee: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <Button onClick={handleCreateProgram} disabled={createProgram.isPending} className="w-full">
                    {createProgram.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Program
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="batches">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Active Batches</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {batches?.map(b => (
                      <div key={b.id} className="flex justify-between items-center p-4 rounded-lg bg-muted/30 border border-border">
                        <div>
                          <p className="font-semibold">{b.name}</p>
                          <p className="text-sm text-muted-foreground">Starts: {new Date(b.startDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Create Batch</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Program</Label>
                    <Select onValueChange={(val) => setNewBatch({...newBatch, programId: val})}>
                      <SelectTrigger><SelectValue placeholder="Select Program" /></SelectTrigger>
                      <SelectContent>
                        {programs?.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Batch Name</Label>
                    <Input 
                      value={newBatch.name} 
                      onChange={(e) => setNewBatch({...newBatch, name: e.target.value})}
                      placeholder="e.g. Batch A - 2024"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input type="date" onChange={(e) => setNewBatch({...newBatch, startDate: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input type="date" onChange={(e) => setNewBatch({...newBatch, endDate: e.target.value})} />
                    </div>
                  </div>
                  <Button onClick={handleCreateBatch} disabled={createBatch.isPending} className="w-full">
                    Create Batch
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
