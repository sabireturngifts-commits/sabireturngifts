import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { CustomerUser, MainCategory } from "@/types/catalog";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface BulkInquiryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: MainCategory[];
  prefillOccasion?: string;
  customer?: CustomerUser | null;
}

export function BulkInquiryModal({
  open,
  onOpenChange,
  categories,
  prefillOccasion = "",
  customer,
}: BulkInquiryModalProps) {
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [occasion, setOccasion] = useState(prefillOccasion || "Birthday Celebration");
  const [categoryInterest, setCategoryInterest] = useState("Chocolates & Sweets");
  const [estimatedQuantity, setEstimatedQuantity] = useState(50);
  const [eventDate, setEventDate] = useState("");
  const [budgetPerGift, setBudgetPerGift] = useState("₹75 – ₹150");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<{ id: string; message: string } | null>(null);

  useEffect(() => {
    if (prefillOccasion) {
      setOccasion(prefillOccasion);
    }
  }, [prefillOccasion]);

  useEffect(() => {
    if (open && customer) {
      setName((prev) => prev || customer.name);
      setEmail((prev) => prev || customer.email);
      setPhone((prev) => prev || customer.phone || "");
    }
  }, [open, customer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.submitInquiry({
        name,
        phone,
        email,
        occasion,
        categoryInterest,
        estimatedQuantity,
        eventDate,
        budgetPerGift,
        notes,
      });
      setSuccessRef({ id: res.inquiry.id, message: res.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSuccessRef(null);
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {successRef ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-md bg-[#F5E9EC] text-[#25364A]">
              <CheckCircle2 className="size-6" />
            </div>
            <DialogTitle className="mt-4">Quote Request Confirmed</DialogTitle>
            <DialogDescription className="mx-auto mt-2 max-w-md">
              {successRef.message}
            </DialogDescription>
            <div className="mt-4 inline-block rounded-md border border-[#E2E5E8] bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-[#1D2938]">
              Reference ID: {successRef.id}
            </div>
            <div className="mt-6">
              <Button onClick={resetAndClose}>Done</Button>
            </div>
          </div>
        ) : (
          <div>
            <DialogTitle>Request Custom Return Gift Quote</DialogTitle>
            <DialogDescription className="mt-1">
              Share your event details for bespoke photocover designs, bulk quantity pricing, and
              pan-India dispatch schedules.
            </DialogDescription>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#1D2938]">
                    Full Name *
                  </label>
                  <Input
                    id="inq-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#1D2938]">
                    Phone / WhatsApp *
                  </label>
                  <Input
                    id="inq-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-occasion" className="block text-xs font-semibold text-[#1D2938]">
                    Occasion / Function *
                  </label>
                  <Input
                    id="inq-occasion"
                    required
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="e.g., Seemantham, 1st Birthday, Corporate Event"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="inq-category" className="block text-xs font-semibold text-[#1D2938]">
                    Preferred Gift Category
                  </label>
                  <select
                    id="inq-category"
                    value={categoryInterest}
                    onChange={(e) => setCategoryInterest(e.target.value)}
                    className="mt-1 flex h-10 w-full rounded-md border border-[#E2E5E8] bg-white px-3 text-sm text-[#1D2938] focus:border-[#25364A] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label htmlFor="inq-qty" className="block text-xs font-semibold text-[#1D2938]">
                    Estimated Quantity
                  </label>
                  <Input
                    id="inq-qty"
                    type="number"
                    min={1}
                    value={estimatedQuantity}
                    onChange={(e) => setEstimatedQuantity(Number(e.target.value) || 25)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="inq-budget" className="block text-xs font-semibold text-[#1D2938]">
                    Budget Per Gift
                  </label>
                  <Input
                    id="inq-budget"
                    value={budgetPerGift}
                    onChange={(e) => setBudgetPerGift(e.target.value)}
                    placeholder="e.g., ₹100 – ₹200"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="inq-date" className="block text-xs font-semibold text-[#1D2938]">
                    Event Date
                  </label>
                  <Input
                    id="inq-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-email" className="block text-xs font-semibold text-[#1D2938]">
                  Email Address (Optional)
                </label>
                <Input
                  id="inq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1"
                />
              </div>

              <div>
                <label htmlFor="inq-notes" className="block text-xs font-semibold text-[#1D2938]">
                  Customisation &amp; Delivery Notes
                </label>
                <textarea
                  id="inq-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mention photo wrapper requirements, city for delivery, or combo preferences..."
                  className="mt-1 w-full rounded-md border border-[#E2E5E8] bg-white px-3.5 py-2 text-sm text-[#1D2938] placeholder:text-[#58636D] focus:border-[#25364A] focus:ring-2 focus:ring-[#25364A]/15 focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Quote Request"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
