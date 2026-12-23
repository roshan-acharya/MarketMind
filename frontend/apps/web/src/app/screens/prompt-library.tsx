import { useMemo, useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { cn } from "../components/ui/utils";
import { toast } from "sonner";
import { Search, Copy, Check } from "lucide-react";
import type { PromptItem } from "../lib/data";

const types = ["All", "Poster Generation", "Product Photography", "Video Generation", "Caption", "Reel Script"];

export function PromptLibrary() {
  const items: PromptItem[] = [];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [copied, setCopied] = useState<string | null>(null);

  const results = useMemo(
    () =>
      items.filter(
        (p) =>
          (filter === "All" || p.type === filter) &&
          (p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.prompt.toLowerCase().includes(query.toLowerCase())),
      ),
    [query, filter],
  );

  const copy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    toast.success("Prompt copied to clipboard");
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-8">
      <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>AI Prompt Library</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground text-sm">
        Ready-to-copy prompts tailored to your Dashain Heritage Collection campaign — for business owners
        who don&apos;t want to figure out how to prompt AI tools.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              filter === t
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {results.map((p) => (
          <Card key={p.id} className="flex flex-col p-5 transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge variant="secondary" className="mb-2">{p.type}</Badge>
                <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>{p.title}</h3>
              </div>
              <Button variant="outline" size="sm" onClick={() => copy(p.id, p.prompt)}>
                {copied === p.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === p.id ? "Copied" : "Copy"}
              </Button>
            </div>
            <pre
              className="mt-3 flex-1 whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm text-foreground"
              style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", lineHeight: 1.5 }}
            >
              {p.prompt}
            </pre>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.tools.map((t) => (
                <Badge key={t} variant="outline" className="border-border">{t}</Badge>
              ))}
            </div>
          </Card>
        ))}
        {results.length === 0 && (
          <p className="text-muted-foreground text-sm">No prompts match your search.</p>
        )}
      </div>
    </div>
  );
}
