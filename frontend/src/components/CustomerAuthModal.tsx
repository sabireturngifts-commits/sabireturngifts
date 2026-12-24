import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Tag } from "lucide-react";
import type { CustomerUser } from "@/types/catalog";
import { api } from "@/lib/api";
import { getRuntimeEnv } from "@/lib/runtimeEnv";
import { ChocolateMelt } from "@/components/ChocolateMelt";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface CustomerAuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  googleClientId?: string;
  memberDiscountPercent?: number;
  reason?: string | null;
  onSuccess: (user: CustomerUser) => void | Promise<void>;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme?: string; size?: string; width?: number; text?: string }
          ) => void;
        };
      };
    };
  }
}

export function CustomerAuthModal({
  open,
  onOpenChange,
  googleClientId,
  memberDiscountPercent = 5,
  reason,
  onSuccess,
}: CustomerAuthModalProps) {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const rawClientId = (
    googleClientId ||
    getRuntimeEnv("VITE_GOOGLE_CLIENT_ID") ||
    ""
  ).trim();
  const isSecretMistaken = rawClientId.startsWith("GOCSPX-");
  const effectiveClientId =
    !isSecretMistaken && rawClientId.endsWith(".apps.googleusercontent.com")
      ? rawClientId
      : "";

  useEffect(() => {
    if (!open || !effectiveClientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: effectiveClientId,
        callback: async (resp) => {
          if (!resp.credential) return;
          setSubmitting(true);
          setError(null);
          try {
            const res = await api.customerGoogleLogin(resp.credential);
            await Promise.resolve(onSuccess(res.user));
            onOpenChange(false);
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Google sign-in failed."
            );
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 340,
        text: "continue_with",
      });
    };

    let cancelled = false;
    const renderBtn = () => {
      if (cancelled) return;
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      initGoogle();
    };

    if (window.google?.accounts?.id) {
      const timer = setTimeout(renderBtn, 40);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    const scriptId = "google-gsi-client";
    if (!document.getElementById(scriptId)) {
      const s = document.createElement("script");
      s.id = scriptId;
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.onload = () => setTimeout(renderBtn, 40);
      document.head.appendChild(s);
    } else {
      const timer = setTimeout(renderBtn, 150);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [open, effectiveClientId, onSuccess, onOpenChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res =
        mode === "signin"
          ? await api.customerLogin({ email, password })
          : await api.customerRegister({ name, email, phone, password });
      await Promise.resolve(onSuccess(res.user));
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="relative max-w-md pt-12">
        <ChocolateMelt
          drips={8}
          length={14}
          barHeight={10}
          cornerRadius={6}
          fallingDrops={false}
          className="!z-[15]"
        />
        <div className="relative z-[3] flex items-center gap-2">
          <Badge variant="gold" className="gap-1">
            <Tag className="size-3" />
            {memberDiscountPercent}% Member Discount
          </Badge>
        </div>

        <DialogTitle className="mt-2 font-heading text-2xl font-bold text-[#332725]">
          {mode === "signin"
            ? `Sign in & Save ${memberDiscountPercent}%`
            : "Create Member Account"}
        </DialogTitle>
        <DialogDescription className="mt-1 text-xs">
          Save your cart across devices, track custom orders &amp; WhatsApp inquiries by email,
          and unlock automatic {memberDiscountPercent}% member savings.
        </DialogDescription>

        {reason && (
          <div className="mt-3 rounded-md border border-[#593C3B]/50 bg-[#593C3B]/15 px-3 py-2 text-xs font-medium text-[#593C3B]">
            {reason}
          </div>
        )}

        {/* Google Sign-In Section */}
        <div className="mt-4">
          {effectiveClientId ? (
            <div ref={googleBtnRef} className="flex justify-center" />
          ) : (
            <button
              type="button"
              onClick={() =>
                setError(
                  isSecretMistaken
                    ? "The configured GOOGLE_CLIENT_ID starts with 'GOCSPX-' (which is a Client Secret, causing Google Error 401: invalid_client). Replace it in Render GOOGLE_CLIENT_ID with your OAuth Client ID ending in '.apps.googleusercontent.com'."
                    : "Set GOOGLE_CLIENT_ID (ending in .apps.googleusercontent.com) in Render Environment to enable Google Sign-In automatically, or sign in below with Email."
                )
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-md border border-[#EBDCD7] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#564441] shadow-2xs transition-colors hover:bg-[#FFF5F2]"
            >
              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </button>
          )}
        </div>

        <div className="relative my-4 flex items-center">
          <div className="flex-1 border-t border-[#EBDCD7]" />
          <span className="px-3 text-[11px] font-medium text-[#6F5A56]">or with email</span>
          <div className="flex-1 border-t border-[#EBDCD7]" />
        </div>

        <div className="flex rounded-md border border-[#EBDCD7] bg-[#FFF5F2] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`flex-1 rounded py-1.5 transition-colors ${
              mode === "signin"
                ? "bg-[#593C3B] text-[#FFF5F2]"
                : "text-[#332725] hover:bg-[#FFFFFF]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex-1 rounded py-1.5 transition-colors ${
              mode === "register"
                ? "bg-[#593C3B] text-[#FFF5F2]"
                : "text-[#332725] hover:bg-[#FFFFFF]"
            }`}
          >
            New Account ({memberDiscountPercent}% Off)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === "register" && (
            <>
              <div>
                <label htmlFor="cust-name" className="block text-xs font-semibold text-[#332725]">
                  Full Name *
                </label>
                <Input
                  id="cust-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1"
                />
              </div>
              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#332725]">
                  WhatsApp / Mobile (Optional)
                </label>
                <Input
                  id="cust-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 93634 38753"
                  className="mt-1"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="cust-email" className="block text-xs font-semibold text-[#332725]">
              Email Address *
            </label>
            <Input
              id="cust-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1"
            />
          </div>

          <div>
            <label htmlFor="cust-pass" className="block text-xs font-semibold text-[#332725]">
              Password *
            </label>
            <Input
              id="cust-pass"
              type="password"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              className="mt-1"
            />
          </div>

          <div className="flex items-center gap-2 rounded-md bg-[#FFFFFF] px-3 py-2 text-xs text-[#332725]">
            <CheckCircle2 className="size-4 shrink-0 text-[#593C3B]" />
            <span>
              {memberDiscountPercent}% member savings applied automatically in cart &amp; product
              pages.
            </span>
          </div>

          {error && (
            <div className="rounded-md border border-[#F3CACA] bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="outline"
            className="w-full border-[#593C3B]/75 bg-[#FFF5F2] font-semibold text-[#593C3B] hover:border-[#593C3B] hover:bg-[#FFF5F2] hover:text-[#593C3B]"
            disabled={submitting}
          >
            {submitting
              ? "Please wait..."
              : mode === "signin"
                ? `Sign In & Unlock ${memberDiscountPercent}% Off`
                : `Create Account & Unlock ${memberDiscountPercent}% Off`}
          </Button>
        </form>

        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="cursor-pointer text-[11px] font-medium text-[#6F5A56] underline-offset-2 hover:text-[#332725] hover:underline"
          >
            Browse products first (Close)
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
