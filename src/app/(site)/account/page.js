import PageBanner from "@/components/site/PageBanner";
import AccountView from "./AccountView";
import { systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("account", "/account");
}

export default function AccountPage() {
  return (
    <>
      <PageBanner title="My Account" crumbs={[{ label: "My Account" }]} />
      <AccountView />
    </>
  );
}
