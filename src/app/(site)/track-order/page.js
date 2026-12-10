import PageBanner from "@/components/site/PageBanner";
import TrackView from "./TrackView";
import { systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("track-order", "/track-order");
}

export default function TrackOrderPage() {
  return (
    <>
      <PageBanner title="Track Your Order" crumbs={[{ label: "Track Order" }]} />
      <div className="container-x max-w-3xl py-14">
        <TrackView />
      </div>
    </>
  );
}
