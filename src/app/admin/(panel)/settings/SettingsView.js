"use client";

import { useState } from "react";
import { CheckCircle2, Copy, ShieldAlert } from "lucide-react";
import { Card, Field, Input, PageHeader, Spinner, Tabs, Textarea, Toggle, PasswordField } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import { useToast } from "@/components/admin/Toast";
import { ObjectList, SaveBar, bind, useSettings } from "@/components/admin/settings";

function Loading({ s }) {
  if (s.error)
    return (
      <Card>
        <p className="flex items-center gap-2 text-sm text-red-600">
          <ShieldAlert className="h-4 w-4" /> {s.error}
        </p>
      </Card>
    );
  return <Spinner />;
}

function General() {
  const s = useSettings("general");
  if (!s.value) return <Loading s={s} />;
  const b = bind(s);
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Store identity">
          <div className="space-y-5">
            <Field label="Store name">
              <Input {...b.input("siteName")} />
            </Field>
            <Field label="Tagline">
              <Input {...b.input("tagline")} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <ImageField label="Logo" {...b.image("logo")} aspect="aspect-[3/2]" />
              <ImageField label="Favicon" {...b.image("favicon", { alt: false })} aspect="aspect-square" hint="Square PNG, 512×512 recommended" />
            </div>
          </div>
        </Card>
        <Card title="Contact details" subtitle="Shown in the header, footer, contact page and WhatsApp button.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone (for calls)" hint="Digits only, e.g. 9811966306">
              <Input {...b.input("phone")} />
            </Field>
            <Field label="Phone (display)">
              <Input {...b.input("phoneDisplay")} />
            </Field>
            <Field label="WhatsApp number" hint="With country code, e.g. 919811966306. Empty = hide button.">
              <Input {...b.input("whatsapp")} />
            </Field>
            <Field label="Email">
              <Input {...b.input("email")} />
            </Field>
            <Field label="Address" className="sm:col-span-2">
              <Textarea rows={2} {...b.input("address")} />
            </Field>
            <Field label="Opening hours" className="sm:col-span-2">
              <Input {...b.input("hours")} />
            </Field>
            <Field label="Google Maps embed URL" hint="Google Maps → Share → Embed a map → copy the src=&quot;…&quot; link. Empty = map from address." className="sm:col-span-2">
              <Input {...b.input("mapEmbed")} placeholder="https://www.google.com/maps/embed?pb=…" />
            </Field>
          </div>
        </Card>
        <Card title="Announcement bar">
          <div className="space-y-4">
            <Toggle {...b.toggle("showAnnouncement")} label="Show announcement" description="Shown in the pink top bar." />
            <Field label="Text">
              <Input {...b.input("announcement")} />
            </Field>
          </div>
        </Card>
        <Card title="Social links">
          <div className="grid gap-4 sm:grid-cols-2">
            {["facebook", "instagram", "x", "youtube"].map((k) => (
              <Field key={k} label={k === "x" ? "X (Twitter)" : k[0].toUpperCase() + k.slice(1)}>
                <Input {...b.input(`socials.${k}`)} placeholder="https://" />
              </Field>
            ))}
          </div>
        </Card>
        <Card title="Footer" className="xl:col-span-2">
          <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
            <div className="space-y-5">
              <Field label="About text">
                <Textarea rows={3} {...b.input("footerAbout")} />
              </Field>
              <Field label="Copyright" hint="{year} is replaced with the current year.">
                <Input {...b.input("copyright")} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Powered by">
                  <Input {...b.input("poweredBy")} />
                </Field>
                <Field label="Powered by link">
                  <Input {...b.input("poweredByUrl")} />
                </Field>
              </div>
            </div>
            <div className="space-y-5">
              <ImageField label="Footer background" {...b.image("footerBg")} />
              <ImageField label="Default page banner" {...b.image("pageBanner")} hint="Used on Blog, Contact & policy pages" />
            </div>
          </div>
        </Card>
      </div>
      <SaveBar s={s} />
    </>
  );
}

function Payments() {
  const s = useSettings("payment");
  const toast = useToast();
  if (!s.value) return <Loading s={s} />;
  const b = bind(s);
  const webhook = typeof window !== "undefined" ? `${window.location.origin}/api/payment/webhook` : "/api/payment/webhook";
  const env = s.env || {};
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Razorpay" subtitle="Accept UPI, cards, net-banking & wallets.">
          <div className="space-y-5">
            <Toggle {...b.toggle("razorpayEnabled")} label="Enable online payments" />
            <Field label="Key ID" hint={env.RAZORPAY_KEY_ID ? "A key is also set in the server environment (used when this is empty)." : "Razorpay Dashboard → Account & Settings → API Keys"}>
              <Input {...b.input("razorpayKeyId")} placeholder="rzp_live_…" autoComplete="off" />
            </Field>
            <Field label="Key secret" hint="Stored securely and never shown again. Leave as •••• to keep the current secret.">
              <PasswordField {...b.input("razorpayKeySecret")} autoComplete="new-password" />
            </Field>
            <Field label="Webhook secret" hint="Razorpay → Webhooks → set the same secret there.">
              <PasswordField {...b.input("razorpayWebhookSecret")} autoComplete="new-password" />
            </Field>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-700">Webhook URL</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-white px-3 py-2 text-xs">{webhook}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(webhook);
                    toast("Copied");
                  }}
                  className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-navy"
                  aria-label="Copy webhook URL"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Events: payment.captured, payment.failed, refund.processed</p>
            </div>
          </div>
        </Card>
        <Card title="Cash on Delivery">
          <div className="space-y-5">
            <Toggle {...b.toggle("codEnabled")} label="Enable Cash on Delivery" />
            <Field label="COD extra charge (₹)" hint="0 = free">
              <Input {...b.number("codCharge")} min="0" />
            </Field>
            <Field label="COD available up to order value (₹)" hint="0 = no limit">
              <Input {...b.number("codMaxOrder")} min="0" />
            </Field>
          </div>
        </Card>
      </div>
      <SaveBar s={s} />
    </>
  );
}

function Shipping() {
  const s = useSettings("shipping");
  if (!s.value) return <Loading s={s} />;
  const b = bind(s);
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Shipping charges">
          <div className="space-y-5">
            <Field label="Flat shipping charge (₹)">
              <Input {...b.number("flatRate")} min="0" />
            </Field>
            <Field label="Free shipping above (₹)" hint="0 = never free">
              <Input {...b.number("freeAbove")} min="0" />
            </Field>
            <Field label="Estimated delivery text">
              <Input {...b.input("estimatedDelivery")} />
            </Field>
          </div>
        </Card>
        <Card title="Tax & notifications">
          <div className="space-y-5">
            <Field label="Tax / GST %" hint="0 = no tax line">
              <Input {...b.number("taxPercent")} min="0" step="0.01" />
            </Field>
            <Toggle {...b.toggle("taxInclusive")} label="Prices already include tax" description="If off, tax is added on top at checkout." />
            <Field label="New-order notification email" hint="Leave empty to use ADMIN_NOTIFY_EMAIL from the server settings.">
              <Input {...b.input("orderNotifyEmail")} />
            </Field>
          </div>
        </Card>
      </div>
      <SaveBar s={s} />
    </>
  );
}

function ShopPage() {
  const s = useSettings("shop");
  if (!s.value) return <Loading s={s} />;
  const b = bind(s);
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card title="Shop banner slider" subtitle="Full-width banners at the top of the Shop page. Recommended size 2560×1113.">
          <ObjectList
            value={s.value.banners}
            onChange={(v) => s.set("banners", v)}
            addLabel="Add banner"
            title={(x, i) => x.alt || `Banner ${i + 1}`}
            fields={[
              { key: "image", label: "Image", type: "image", span: "full", aspect: "aspect-[2.3/1]", alt: false },
              { key: "alt", label: "Alt text (SEO)" },
              { key: "link", label: "Link (optional)", placeholder: "/product-category/hair-wigs" },
            ]}
          />
        </Card>
        <Card title="Product listing">
          <div className="space-y-5">
            <Field label="Products per page">
              <Input {...b.number("perPage")} min="4" max="48" />
            </Field>
            <Toggle {...b.toggle("showCategoryBar")} label="Show category buttons" description="Quick category filter above the products." />
          </div>
        </Card>
      </div>
      <SaveBar s={s} />
    </>
  );
}

export default function SettingsView() {
  const [tab, setTab] = useState("general");
  return (
    <>
      <PageHeader title="Settings" subtitle="Store details, payments, shipping and the shop page." />
      <Tabs
        tabs={[
          { key: "general", label: "General" },
          { key: "payments", label: "Payments" },
          { key: "shipping", label: "Shipping & Tax" },
          { key: "shop", label: "Shop Page" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "general" && <General />}
      {tab === "payments" && <Payments />}
      {tab === "shipping" && <Shipping />}
      {tab === "shop" && <ShopPage />}
      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 className="h-3.5 w-3.5" /> Payment, Shipping and SEO settings can only be changed by an Admin (not Managers).
      </p>
    </>
  );
}
