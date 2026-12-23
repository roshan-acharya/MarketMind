import { useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { cn } from "../components/ui/utils";
import { Sparkles, ArrowLeft } from "lucide-react";
import { promotionTypes, campaignGoals, durationOptions } from "../lib/data";

export interface CampaignFormData {
  goal: string;
  duration: string;
  ageGroup: string;
  gender: string;
  location: string;
  customerType: string;
  budget: string;
  promotionType: string;
  notes: string;
}

export function CampaignCreate({
  onAnalyze,
  onBack,
}: {
  onAnalyze: (data: CampaignFormData) => void;
  onBack: () => void;
}) {
  const [goal, setGoal] = useState("Increase Sales");
  const [duration, setDuration] = useState("7 days");
  const [promo, setPromo] = useState("Festival Promotion");
  const [ageGroup, setAgeGroup] = useState("18–35");
  const [gender, setGender] = useState("All");
  const [location, setLocation] = useState("Kathmandu Valley");
  const [customerType, setCustomerType] = useState("Young professionals");
  const [budget, setBudget] = useState("10,000");
  const [notes, setNotes] = useState("");

  function handleAnalyze() {
    onAnalyze({
      goal,
      duration,
      ageGroup,
      gender,
      location,
      customerType,
      budget: budget.replace(/,/g, ""),
      promotionType: promo,
      notes,
    });
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Button>

      <div className="mb-8">
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>Create a campaign</h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Tell us your goal and duration — the AI analyzes market context, then decides what to
          promote, when, where and why.
        </p>
      </div>

      <div className="space-y-6">
        <Card className="p-6">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-4">
            Goal & duration
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Campaign goal</Label>
              <Select value={goal} onValueChange={setGoal}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {campaignGoals.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Campaign duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {durationOptions.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {duration === "Custom" && (
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <Input type="date" aria-label="Start date" />
                  <Input type="date" aria-label="End date" />
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-muted-foreground text-sm">
            The AI selects the products to promote from your business profile — you don&apos;t pick them here.
          </p>
        </Card>

        <Card className="p-6">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-4">
            Target audience
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Age group</Label>
              <Input value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Gender</Label>
              <Select value={gender} onValueChange={setGender}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["All", "Male", "Female", "Other"].map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Customer type</Label>
              <Input value={customerType} onChange={(e) => setCustomerType(e.target.value)} />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-4">
            Budget & promotion
          </h2>
          <div className="grid gap-2">
            <Label>Total campaign budget (NPR)</Label>
            <Input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              style={{ fontFamily: "var(--font-mono)" }}
            />
          </div>
          <div className="mt-4 grid gap-2">
            <Label>Promotion type</Label>
            <div className="flex flex-wrap gap-2">
              {promotionTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => setPromo(t)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition-colors",
                    promo === t
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="grid gap-2">
            <Label>Additional notes (optional)</Label>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Target premium customers, focus on online sales, promote new collection only."
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button size="lg" onClick={handleAnalyze}>
            <Sparkles className="h-4 w-4" /> Analyze campaign
          </Button>
        </div>
      </div>
    </div>
  );
}
