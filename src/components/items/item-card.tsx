import Link from "next/link";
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
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-teal-700/40 hover:shadow-md">
      <Link aria-label={`View ${item.title}`} href={`/items/${item.id}`}>
        <div className="flex aspect-[4/3] items-center justify-center bg-[#f0f3f1]">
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
            <div className="text-center text-slate-400">
              <span aria-hidden="true" className="text-4xl">□</span>
              <p className="mt-2 text-sm">No image available</p>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                item.type === "LOST"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-teal-50 text-teal-900"
              }`}
            >
              {item.type === "LOST" ? "Lost" : "Found"}
            </span>
            <span className="text-xs text-slate-500">
              {categoryLabels[item.category]}
            </span>
          </div>
          <h3 className="mt-4 line-clamp-1 text-lg font-semibold text-slate-900 group-hover:text-teal-900">
            {item.title}
          </h3>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
            {item.description}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="line-clamp-1">{item.location}</span>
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
