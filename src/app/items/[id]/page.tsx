import { ItemDetails } from "@/components/items/item-details";

type ItemDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function ItemDetailsPage({ params }: ItemDetailsPageProps) {
  const { id } = await params;
  return <ItemDetails id={id} />;
}
