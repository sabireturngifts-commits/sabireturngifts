import { useState } from "react";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import type { AnnouncementItem } from "@/types/catalog";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminAnnouncementManagerProps {
  announcements: AnnouncementItem[];
  onRefresh: () => Promise<void>;
}

export function AdminAnnouncementManager({
  announcements,
  onRefresh,
}: AdminAnnouncementManagerProps) {
  const [text, setText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Explore");
  const [linkTarget, setLinkTarget] = useState("#catalog");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        await api.updateAnnouncement(editingId, {
          text: text.trim(),
          ctaLabel: ctaLabel.trim() || undefined,
          linkTarget: linkTarget.trim() || undefined,
        });
        setEditingId(null);
      } else {
        await api.createAnnouncement({
          text: text.trim(),
          ctaLabel: ctaLabel.trim() || undefined,
          linkTarget: linkTarget.trim() || undefined,
          displayOrder: announcements.length + 1,
          isActive: true,
        });
      }
      setText("");
      setCtaLabel("Explore");
      setLinkTarget("#catalog");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: AnnouncementItem) => {
    await api.updateAnnouncement(item.id, { isActive: !item.isActive });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await api.deleteAnnouncement(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#EBDCD7] bg-[#FFFFFF] p-5">
        <div className="flex items-center gap-2">
          <Megaphone className="size-4 text-[#593C3B]" />
          <h2 className="font-heading text-lg font-bold text-[#332725]">
            Top Announcement Runner Bar
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6F5A56]">
          Messages added here scroll continuously across the midnight-navy announcement runner bar
          at the very top of the website.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="ann-text" className="block text-xs font-semibold text-[#332725]">
              Runner Message *
            </label>
            <Input
              id="ann-text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Festive Combo Offer: Free Custom Thank-You Tags on 50+ Orders"
              className="mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ann-cta" className="block text-xs font-semibold text-[#332725]">
              Pill Label
            </label>
            <Input
              id="ann-cta"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="Send on WhatsApp"
              className="mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ann-link" className="block text-xs font-semibold text-[#332725]">
              Click Target
            </label>
            <Input
              id="ann-link"
              value={linkTarget}
              onChange={(e) => setLinkTarget(e.target.value)}
              placeholder="#catalog or action:whatsapp"
              className="mt-1"
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <Button type="submit" className="w-full" disabled={saving}>
              <Plus className="size-4" />
              {editingId ? "Update Line" : "Add Runner Line"}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null);
                  setText("");
                  setLinkTarget("#catalog");
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#EBDCD7] bg-[#FFFFFF]">
        <div className="border-b border-[#EBDCD7] bg-[#F9ECE8] px-5 py-3 text-xs font-semibold text-[#332725]">
          Active &amp; Scheduled Runner Messages ({announcements.length})
        </div>
        <div className="divide-y divide-[#EBDCD7]">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={item.isActive ? "default" : "outline"}>
                    {item.isActive ? "Live" : "Hidden"}
                  </Badge>
                  {item.linkTarget && (
                    <span className="text-[11px] font-medium text-[#6F5A56]">
                      Target: {item.linkTarget}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#332725]">{item.text}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void handleToggle(item)}
                >
                  {item.isActive ? "Hide" : "Show"}
                </Button>
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Edit announcement"
                  onClick={() => {
                    setEditingId(item.id);
                    setText(item.text);
                    setLinkTarget(item.linkTarget ?? "");
                  }}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="outline"
                  aria-label="Delete announcement"
                  className="text-[#B42318] hover:bg-[#FDF2F2]"
                  onClick={() => void handleDelete(item.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
