import { useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { cn } from "../components/ui/utils";
import { Check, X, Upload, ArrowRight, ArrowLeft, Image as ImageIcon } from "lucide-react";
import {
  businessCategories,
  priceRanges,
  emptyProfile,
  type BusinessProfile,
  type ProductItem,
} from "../lib/data";

interface Props {
  onComplete: (p: BusinessProfile) => void;
  initial?: BusinessProfile;
  editing?: boolean;
  onCancel?: () => void;
}

export function ProfileSetup({ onComplete, initial, editing, onCancel }: Props) {
  const [step, setStep] = useState(0);
  const [p, setP] = useState<BusinessProfile>(initial ?? emptyProfile);
  const [prodName, setProdName] = useState("");
  const [prodImage, setProdImage] = useState("");

  const set = (k: keyof BusinessProfile, v: string) => setP((s) => ({ ...s, [k]: v }));

  const addProduct = () => {
    const name = prodName.trim();
    if (!name) return;
    if (p.products.some((pr) => pr.name === name)) return;
    setP((s) => ({ ...s, products: [...s.products, { name, image_url: prodImage.trim() }] }));
    setProdName("");
    setProdImage("");
  };

  const removeProduct = (name: string) => {
    setP((s) => ({ ...s, products: s.products.filter((pr) => pr.name !== name) }));
  };

  const steps = ["Business Information", "Social Presence"];

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 text-center">
        <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}>
          {editing ? "Edit business profile" : "Set up your business profile"}
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          This helps the AI understand your market context. You only do this once.
        </p>
      </div>

      <div className="mb-8 flex items-center justify-center gap-4">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm transition-colors",
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                      ? "border-2 border-primary text-primary"
                      : "border border-border text-muted-foreground",
                )}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={cn("text-sm", i === step ? "text-foreground" : "text-muted-foreground")}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && <div className="h-px w-8 bg-border" />}
          </div>
        ))}
      </div>

      <Card className="p-6">
        {step === 0 ? (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-signal/15 text-signal">
                  {p.name ? p.name.slice(0, 2).toUpperCase() : "?"}
                </AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4" /> Upload logo
              </Button>
            </div>

            <div className="grid gap-2">
              <Label>Business name</Label>
              <Input value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="ABC Fashion" />
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Business category</Label>
                <Select value={p.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessCategories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Location</Label>
                <Input value={p.location} onChange={(e) => set("location", e.target.value)} placeholder="Kathmandu" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Business description</Label>
              <Textarea
                value={p.description}
                onChange={(e) => set("description", e.target.value)}
                rows={3}
                placeholder="Tell the AI what your business does…"
              />
            </div>

            <div className="grid gap-2">
              <Label>Products / Services</Label>
              <div className="space-y-2">
                {p.products.map((prod) => (
                  <div key={prod.name} className="flex items-center gap-2 rounded-lg border border-input bg-input-background px-3 py-2">
                    {prod.image_url ? (
                      <img src={prod.image_url} alt="" className="h-8 w-8 rounded object-cover" />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <span className="flex-1 text-sm">{prod.name}</span>
                    <button onClick={() => removeProduct(prod.name)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Product name"
                    className="min-w-0 flex-1 rounded-lg border border-input bg-input-background px-3 py-2 text-sm outline-none"
                  />
                  <input
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="Image URL (optional)"
                    className="min-w-0 flex-1 rounded-lg border border-input bg-input-background px-3 py-2 text-sm outline-none"
                  />
                  <Button type="button" size="sm" onClick={addProduct}>Add</Button>
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Price range</Label>
              <Select value={p.priceRange} onValueChange={(v) => set("priceRange", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select price range" />
                </SelectTrigger>
                <SelectContent>
                  {priceRanges.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-muted-foreground text-sm">
              Add your existing channels (all optional) so the AI can tailor platform recommendations.
            </p>
            <div className="grid gap-2">
              <Label>Facebook page</Label>
              <Input value={p.facebook ?? ""} onChange={(e) => set("facebook", e.target.value)} placeholder="facebook.com/yourpage" />
            </div>
            <div className="grid gap-2">
              <Label>Instagram</Label>
              <Input value={p.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} placeholder="@yourhandle" />
            </div>
            <div className="grid gap-2">
              <Label>TikTok</Label>
              <Input value={p.tiktok ?? ""} onChange={(e) => set("tiktok", e.target.value)} placeholder="@yourhandle" />
            </div>
            <div className="grid gap-2">
              <Label>Website</Label>
              <Input value={p.website ?? ""} onChange={(e) => set("website", e.target.value)} placeholder="yourbusiness.com.np" />
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          {step === 0 ? (
            editing && onCancel ? (
              <Button variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            ) : (
              <span />
            )
          ) : (
            <Button variant="ghost" onClick={() => setStep(0)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}
          {step === 0 ? (
            <Button onClick={() => setStep(1)}>
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={() => onComplete(p)}>
              {editing ? "Save profile" : "Go to dashboard"} <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
