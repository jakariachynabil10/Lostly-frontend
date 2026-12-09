import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ItemReport } from "../../types";
import { Badge } from "../ui/Badge";
import { MapPin, Calendar, Sparkles, Tag, PackageSearch } from "lucide-react";

interface ItemCardProps {
  item: ItemReport;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const isLost = item.type === "LOST";

  const formattedDate = new Date(item.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link
      href={`/${item.type === "LOST" ? "lost-items" : "found-items"}/${item.id}`}
      className="home-glass-card group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-none"
    >
      {/* Media container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.itemName}
            fill
            unoptimized
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400 p-4 text-center">
            <PackageSearch className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
            <span className="text-xs font-medium text-slate-400">
              No photo provided
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={isLost ? "lost" : "found"}>
            {isLost ? "Lost" : "Found"}
          </Badge>
          {item.status === "MATCH_FOUND" && (
            <span className="inline-flex items-center gap-1 rounded-md bg-tag px-2 py-1 text-xs font-semibold text-harbor">
              <Sparkles className="w-2.5 h-2.5" />
              {item.matchesCount ? `${item.matchesCount} matches` : "Match found"}
            </span>
          )}
          {item.status === "RESOLVED" && (
            <Badge variant="resolved">Resolved</Badge>
          )}
        </div>

        {/* Category Pill on bottom right of image */}
        <div className="absolute bottom-3 right-3">
          <span className="flex items-center gap-1 rounded-md bg-slate-900/90 px-2 py-1 text-xs font-medium text-white shadow-sm">
            <Tag className="w-2.5 h-2.5" />
            {item.category?.name || "Uncategorized"}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-2.5">
        <div>
          <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
            {item.itemName}
          </h3>
          {(item.brand || item.color) && (
            <p className="line-clamp-1 text-sm text-slate-600">
              {[item.brand, item.color].filter(Boolean).join(", ")}
            </p>
          )}
        </div>

        <p className="line-clamp-2 text-sm leading-5 text-slate-600">
          {item.description}
        </p>

        {/* Metadata Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs text-slate-600">
          <div className="flex max-w-[55%] items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1 tabular-nums text-slate-600">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
