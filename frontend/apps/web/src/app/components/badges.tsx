import { Badge } from "./ui/badge";
import { cn } from "./ui/utils";

export function PriorityBadge({ level }: { level: "High" | "Medium" | "Low" }) {
  const styles: Record<string, string> = {
    High: "bg-success/10 text-success border-success/20",
    Medium: "bg-warning/10 text-warning border-warning/20",
    Low: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return (
    <Badge variant="outline" className={cn("border", styles[level])}>
      {level} Priority
    </Badge>
  );
}

export function ImpactBadge({
  impact,
}: {
  impact: "positive" | "negative" | "high" | "medium" | "low";
}) {
  const styles: Record<string, string> = {
    positive: "bg-success/10 text-success border-success/20",
    high: "bg-success/10 text-success border-success/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    negative: "bg-destructive/10 text-destructive border-destructive/20",
    low: "bg-destructive/10 text-destructive border-destructive/20",
  };
  const labels: Record<string, string> = {
    positive: "Positive",
    negative: "Negative",
    high: "High",
    medium: "Medium",
    low: "Low",
  };
  return (
    <Badge variant="outline" className={cn("border capitalize", styles[impact])}>
      {labels[impact]}
    </Badge>
  );
}

export function DemandBadge({ level }: { level: "High" | "Medium" | "Low" }) {
  const styles: Record<string, string> = {
    High: "bg-success/10 text-success border-success/20",
    Medium: "bg-warning/10 text-warning border-warning/20",
    Low: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return (
    <Badge variant="outline" className={cn("border", styles[level])}>
      {level} demand
    </Badge>
  );
}

export function Mono({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span style={{ fontFamily: "var(--font-mono)" }} className={className}>
      {children}
    </span>
  );
}
