import { motion } from "motion/react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { ConfidenceRing } from "../components/confidence-ring";
import { PriorityBadge, ImpactBadge, DemandBadge, Mono } from "../components/badges";
import { PieChart, Pie, Cell, ResponsiveContainer, Area, AreaChart } from "recharts";
import {
  CloudSun,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Sparkles,
  BookOpen,
  CalendarRange,
} from "lucide-react";
import {
  generateContentCalendar,
  type CalendarEntry,
  type CampaignReport,
  type RankedProduct,
  type ProductItem,
} from "../lib/data";

const reveal = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: i * 0.06, ease: "easeOut" as const },
});

const TREND_ICON = { up: TrendingUp, down: TrendingDown, flat: Minus } as const;

const IMPACT_MAP: Record<string, "positive" | "negative" | "high" | "medium" | "low"> = {
  positive: "positive",
  negative: "negative",
  high: "high",
  medium: "medium",
  low: "low",
  neutral: "medium",
  "": "medium",
};

function EntryCard({ entry }: { entry: CalendarEntry }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mono className="text-foreground text-sm">{entry.dayLabel}</Mono>
          <Badge
            variant="outline"
            className={
              entry.type === "Reel"
                ? "border-success/20 bg-success/10 text-success"
                : entry.type === "Post"
                  ? "border-warning/20 bg-warning/10 text-warning"
                  : "border-border text-muted-foreground"
            }
          >
            {entry.type}
          </Badge>
        </div>
        <span className="text-muted-foreground text-sm">{entry.product}</span>
      </div>

      <p className="mt-3 text-foreground">&ldquo;{entry.hook}&rdquo;</p>

      {entry.structure ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {entry.structure.map((s, i) => (
            <div key={s.time} className="rounded-lg border border-border p-2">
              <Mono className="text-muted-foreground text-xs">{s.time}</Mono>
              <p className="text-sm">
                {i + 1}. {s.title}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-lg bg-muted p-3 text-muted-foreground text-sm">{entry.note}</p>
      )}

      <div className="mt-3 space-y-1 text-sm">
        <p className="rounded-lg bg-muted p-2 text-muted-foreground">{entry.caption}</p>
        <p>
          <span className="text-muted-foreground">CTA: </span>
          {entry.cta}
        </p>
      </div>
    </div>
  );
}

export function CampaignResult({
  duration,
  report,
  rankedProducts,
  businessProducts,
  onGenerateAssets,
  onOpenPrompts,
  onSave,
  onDelete,
}: {
  duration: string;
  report?: CampaignReport;
  rankedProducts?: RankedProduct[];
  businessProducts?: ProductItem[];
  onGenerateAssets: () => void;
  onOpenPrompts: () => void;
  onSave?: () => void;
  onDelete?: () => void;
}) {
  if (!report) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No campaign report available.</p>
        </Card>
      </div>
    );
  }

  const r = report;
  const products = rankedProducts ?? r.recommendedProducts;
  const trendData = (r.trend.series ?? []).map((v, i) => ({ i, v }));
  const sortedBreakdown = [...r.scoreBreakdown].sort((a, b) => b.value - a.value);
  const calendar = r.contentCalendar && r.contentCalendar.length > 0
    ? [{ label: "", entries: r.contentCalendar }]
    : generateContentCalendar(duration);
  const grouped = calendar.length > 1;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="text-2xl">
            {r.name}
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">
            {r.objective} &middot; {r.duration}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onSave && (
            <Button variant="outline" size="sm" onClick={onSave}>
              <CheckCircle2 className="h-4 w-4" /> Save
            </Button>
          )}
          {onDelete && (
            <Button variant="outline" size="sm" onClick={onDelete}>
              Delete
            </Button>
          )}
          {onOpenPrompts && (
            <Button variant="outline" size="sm" onClick={onOpenPrompts}>
              <BookOpen className="h-4 w-4" /> Prompts
            </Button>
          )}
          {onGenerateAssets && (
            <Button size="sm" onClick={onGenerateAssets}>
              <Sparkles className="h-4 w-4" /> Generate assets
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Score + Breakdown */}
          <motion.div {...reveal(0)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-4">
                <ConfidenceRing value={r.score} size={80} strokeWidth={7} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>Market opportunity</h2>
                    <PriorityBadge level={r.priority} />
                  </div>
                  <span className="mt-1 block text-muted-foreground text-sm">{r.opportunity} opportunity</span>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid gap-3 sm:grid-cols-2">
                {sortedBreakdown.map((b) => (
                  <div key={b.label} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: b.color }}>
                      <span className="text-xs font-bold text-white">{b.value}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{b.label}</p>
                      <p className="text-muted-foreground text-xs">{b.value} pts</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Reasons */}
          <motion.div {...reveal(1)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                Why this campaign works
              </h2>
              <ul className="space-y-2">
                {r.reasons.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>

          {/* Content Calendar */}
          <motion.div {...reveal(2)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-2">
                <CalendarRange className="h-5 w-5 text-muted-foreground" />
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>Content calendar</h2>
              </div>
              <div className="mt-4 space-y-4">
                {calendar.length > 1 ? (
                  <Accordion type="single" collapsible className="space-y-2">
                    {calendar.map((group, gi) => (
                      <AccordionItem key={group.label} value={group.label}>
                        <AccordionTrigger className="text-sm font-medium">{group.label}</AccordionTrigger>
                        <AccordionContent className="space-y-3 pt-3">
                          {group.entries.map((entry) => (
                            <EntryCard key={entry.id} entry={entry} />
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="space-y-3">
                    {calendar[0]?.entries.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} />
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </motion.div>

          {/* Timeline */}
          <motion.div {...reveal(3)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                Campaign timeline
              </h2>
              <div className="space-y-3">
                {r.timeline.map((t) => (
                  <div key={t.day} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <Mono className="text-muted-foreground text-xs">{t.day}</Mono>
                    <p className="text-sm">{t.title}</p>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Weather */}
          <motion.div {...reveal(0)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                  <CloudSun className="h-5 w-5" />
                </div>
                <ImpactBadge impact={IMPACT_MAP[r.weather.impact] ?? "medium"} />
              </div>
              <p className="mt-3 text-muted-foreground text-sm">
                {r.weather.condition || "Weather data"} {r.weather.temp}
              </p>
            </Card>
          </motion.div>

          {/* Festival */}
          <motion.div {...reveal(1)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <ImpactBadge impact={IMPACT_MAP[r.festival.demand] ?? "medium"} />
              </div>
              <p className="mt-3 text-muted-foreground text-sm">
                {r.festival.name || "Festival"} &middot; {r.festival.daysRemaining ?? "—"} days
              </p>
            </Card>
          </motion.div>

          {/* Trend */}
          <motion.div {...reveal(2)} className="md:col-span-2">
            <Card className="h-full p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                  {(() => { const Icon = TREND_ICON[r.trend.direction as keyof typeof TREND_ICON] ?? TrendingUp; return <Icon className="h-5 w-5" />; })()}
                </div>
                <span className="flex items-center gap-1 text-muted-foreground text-sm">
                  <span>{r.trend.arrow || "→"}</span> <Mono className="text-foreground">{r.trend.change}</Mono>
                </span>
              </div>
              <p className="mt-3 text-muted-foreground text-sm">{r.trend.keyword || "Search trends"}</p>
              <div className="h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0a0a0a" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#0a0a0a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="v" stroke="#0a0a0a" strokeWidth={1.5} fill="url(#tg)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </motion.div>

          {/* Products */}
          <motion.div {...reveal(3)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                Recommended products
              </h2>
              <div className="space-y-3">
                {(products ?? []).map((p) => {
                  const productImage = businessProducts
                    ? businessProducts.find((pr) => pr.name === p.name)?.image_url
                    : undefined;
                  return (
                    <div key={p.rank} className="flex items-center gap-3">
                      {productImage ? (
                        <img src={productImage} alt="" className="h-8 w-8 shrink-0 rounded object-cover" />
                      ) : (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
                          {p.rank}
                        </span>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{p.name}</p>
                          <DemandBadge level={p.demand} />
                        </div>
                        <p className="text-muted-foreground text-xs">{p.reason}</p>
                      </div>
                      <span className="text-muted-foreground text-xs">
                        {p.trend === "up" ? "↑" : p.trend === "down" ? "↓" : "→"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Platform allocation */}
          <motion.div {...reveal(4)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                Platform allocation
              </h2>
              <div className="flex items-center gap-3">
                <PieChart width={90} height={90}>
                  <Pie data={r.platforms} dataKey="value" cx={45} cy={45} innerRadius={28} outerRadius={40} strokeWidth={0}>
                    {r.platforms.map((p) => (
                      <Cell key={p.name} fill={p.color} />
                    ))}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {r.platforms.map((p) => (
                    <div key={p.name} className="flex items-center gap-2 text-sm">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                      <span className="flex-1">{p.name}</span>
                      <Mono>{p.value}%</Mono>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Budget */}
          <motion.div {...reveal(5)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                Budget allocation
              </h2>
              <div className="flex items-center gap-3">
                <PieChart width={90} height={90}>
                  <Pie data={r.budget.items} dataKey="value" cx={45} cy={45} innerRadius={28} outerRadius={40} strokeWidth={0}>
                    {r.budget.items.map((b) => (
                      <Cell key={b.label} fill={b.color} />
                    ))}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {r.budget.items.map((b) => (
                    <div key={b.label} className="flex items-center gap-2 text-sm">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                      <span className="flex-1">{b.label}</span>
                      <Mono>NPR {b.value.toLocaleString()}</Mono>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>Total</span>
                    <Mono>NPR {r.budget.total.toLocaleString()}</Mono>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Reel */}
          {r.reel?.hook && (
            <motion.div {...reveal(6)}>
              <Card className="p-5 transition-shadow hover:shadow-md">
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }} className="mb-3">
                  Reel idea
                </h2>
                <p className="text-muted-foreground text-sm">{r.reel.hook}</p>
                {r.reel.structure && r.reel.structure.length > 0 && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {r.reel.structure.map((seg) => (
                      <div key={seg.time} className="rounded-lg border border-border p-2">
                        <Mono className="text-muted-foreground text-xs">{seg.time}</Mono>
                        <p className="text-sm">{seg.title}</p>
                      </div>
                    ))}
                  </div>
                )}
                {r.reel.caption && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="rounded-lg bg-muted p-2 text-muted-foreground">{r.reel.caption}</p>
                    <p className="text-muted-foreground">
                      CTA: {r.reel.cta}
                    </p>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* Campaign-specific prompts */}
          <motion.div {...reveal(7)}>
            <Card className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-muted-foreground" />
                <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>AI Prompts</h2>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  { title: "Poster", content: `Create a promotional poster for ${r.businessName || "this business"} in ${r.location || "the area"} featuring ${r.recommendedProduct?.name || "the featured product"}. Theme: ${r.festival?.name || r.trend?.keyword || "campaign"}. Style clean and premium.` },
                  { title: "Photo", content: `Product photography brief for ${r.recommendedProduct?.name || "the featured product"}: professional e-commerce shot, clean background, soft lighting, ${r.businessName || "brand"} aesthetic.` },
                  { title: "Video", content: `15-second vertical video concept for ${r.businessName || "this business"}: Hook: "${r.reel?.hook || r.reasons[0] || "Showcase the product"}" — quick cuts, upbeat, ${r.duration} campaign window.` },
                ].map((pt) => (
                  <div key={pt.title} className="rounded-lg border border-border p-3">
                    <p className="text-xs font-medium text-muted-foreground">{pt.title}</p>
                    <p className="mt-1 text-sm">{pt.content}</p>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
