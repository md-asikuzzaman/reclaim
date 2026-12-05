import Link from "next/link";
import { ImageIcon, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { PublicItem } from "@/services/api/item.api";

const categoryLabels: Record<PublicItem["category"], string> = {
  ELECTRONICS: "Electronics",
  BOOKS: "Books",
  ID_CARDS: "ID cards",
  KEYS: "Keys",
  BAGS: "Bags",
  CLOTHING: "Clothing",
  ACCESSORIES: "Accessories",
  DOCUMENTS: "Documents",
  OTHER: "Other",
};

export function ItemCard({ item }: { item: PublicItem }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-sm">
      <Link aria-label={`View ${item.title}`} href={`/items/${item.id}`}>
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-100">
          {item.imageUrls[0] ? (
            // External image URLs are user-provided and not configured in next/image yet.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={item.title}
              className="h-full w-full object-cover"
              loading="lazy"
              src={item.imageUrls[0]}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <ImageIcon aria-hidden="true" className="size-8 stroke-[1.4]" />
              <p className="text-xs">No photo</p>
            </div>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-3">
            <Badge
              className={item.type === "LOST" ? "bg-amber-50 text-amber-800 hover:bg-amber-50" : "bg-teal-50 text-teal-900 hover:bg-teal-50"}
              variant="secondary"
            >
              {item.type === "LOST" ? "Lost" : "Found"}
            </Badge>
            <span className="text-xs text-slate-500">
              {categoryLabels[item.category]}
            </span>
          </div>
          <h3 className="mt-3 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-teal-900">
            {item.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
            {item.description}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="flex min-w-0 items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="line-clamp-1">{item.location}</span>
            </span>
            <time dateTime={item.occurredAt}>
              {new Intl.DateTimeFormat("en", {
                month: "short",
                day: "numeric",
              }).format(new Date(item.occurredAt))}
            </time>
          </div>
        </div>
      </Link>
    </article>
  );
}
