import { getCategories, getSettings } from "@/lib/data";
import HeaderClient from "./HeaderClient";

export default async function Header() {
  const [general, categories] = await Promise.all([getSettings("general"), getCategories()]);
  const menuCats = categories
    .filter((c) => c.showInMenu !== false && !c.parent)
    .map((c) => ({ name: c.name, slug: c.slug, image: c.image, imageAlt: c.imageAlt, count: c.count }));
  return <HeaderClient general={general} categories={menuCats} />;
}
