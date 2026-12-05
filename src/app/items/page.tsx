import { ItemsBrowser } from "@/components/items/items-browser";

export const instant = false;

type ItemsPageProps = {
  searchParams: Promise<{ type?: string | string[] }>;
};

export default async function ItemsPage({ searchParams }: ItemsPageProps) {
  const params = await searchParams;
  const requestedType = Array.isArray(params.type) ? params.type[0] : params.type;
  const initialType =
    requestedType === "LOST" || requestedType === "FOUND" ? requestedType : "";

  return <ItemsBrowser initialType={initialType} key={initialType} />;
}
