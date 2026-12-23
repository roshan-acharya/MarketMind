"use client";

import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { ConfidenceRing } from "../components/confidence-ring";
import { cn } from "../components/ui/utils";
import { Plus, MapPin, Tag, ArrowRight, LayoutDashboard } from "lucide-react";
import type { BusinessProfile, Campaign } from "../lib/data";

interface Props {
  profile: BusinessProfile;
  campaigns: Campaign[];
  onCreate: () => void;
  onOpenCampaign: (campaignId: string) => void;
}

const statusStyle: Record<string, string> = {
  Active: "bg-success/10 text-success border-success/20",
  Draft: "bg-muted text-muted-foreground border-border",
  Completed: "bg-primary/10 text-primary border-primary/20",
};

export function Dashboard({ profile, campaigns, onCreate, onOpenCampaign }: Props) {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <Card className="mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="bg-signal/15 text-signal">
              {profile.name ? profile.name.slice(0, 2).toUpperCase() : "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>{profile.name || "My Business"}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-muted-foreground text-sm">
              {profile.category && (
                <span className="flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" /> {profile.category}
                </span>
              )}
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {profile.location}
                </span>
              )}
            </div>
          </div>
        </div>
        <Button onClick={onCreate} size="lg">
          <Plus className="h-4 w-4" /> Create campaign
        </Button>
      </Card>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2" style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>
          <LayoutDashboard className="h-5 w-5 text-muted-foreground" />
          Your Campaigns
        </h2>
        <span className="text-muted-foreground text-sm">{campaigns.length} campaigns</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => (
          <Card
            key={c.id}
            onClick={() => onOpenCampaign(c.id)}
            className="group flex cursor-pointer flex-col justify-between p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge variant="outline" className={cn("mb-2 border", statusStyle[c.status])}>
                  {c.status}
                </Badge>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="leading-snug">
                  {c.name}
                </h3>
              </div>
              <ConfidenceRing value={c.score} size={56} strokeWidth={6} />
            </div>
            <div className="mt-4 flex items-center justify-between text-muted-foreground text-sm">
              <span>{c.date}</span>
              <span className="flex items-center gap-1 text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Open <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Card>
        ))}
        {campaigns.length === 0 && (
          <Card className="col-span-full p-8 text-center text-muted-foreground text-sm">
            No campaigns yet. Create your first campaign to get started.
          </Card>
        )}
      </div>
    </div>
  );
}
