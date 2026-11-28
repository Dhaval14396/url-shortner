"use client";

import { useState } from "react";

import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";

import LinkListing from "@/components/links/link-listing";

const SearchInput = ({ links }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const isSearchActive = normalizedSearch.length > 0;

  const filteredLinks = isSearchActive
    ? links.filter(
        (link) =>
          link.title.toLowerCase().includes(normalizedSearch) ||
          link.original_link.toLowerCase().includes(normalizedSearch) ||
          (link.slug && link.slug.toLowerCase().includes(normalizedSearch))
      )
    : links;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative w-full max-w-xl">
        <Input
          placeholder="Search by title, URL or slug"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-12 pr-12 h-12 text-base rounded-2xl bg-polar border-2 border-swan text-eel placeholder:text-hare focus:bg-white focus:border-duo-blue shadow-duo-card-sm"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-duo-blue pointer-events-none">
          <Search className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </div>
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 size-10 rounded-xl flex items-center justify-center text-wolf hover:text-eel hover:bg-swan/50 cursor-pointer transition-colors"
            aria-label="Clear search"
          >
            <X className="size-4" strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Results or Empty Search State */}
      {isSearchActive && filteredLinks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-swan bg-polar p-8 sm:p-10 text-center my-6 space-y-3">
          <div className="size-14 sm:size-16 rounded-3xl bg-white border-2 border-swan flex items-center justify-center text-duo-orange shadow-duo-card">
            <Search className="size-7 sm:size-8" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h2 className="text-xl font-black text-eel">No links match your search</h2>
            <p className="text-sm font-semibold text-wolf">
              We couldn’t find anything matching &ldquo;{searchTerm}&rdquo;. Try another keyword or clear the search.
            </p>
          </div>
        </div>
      ) : (
        <LinkListing links={filteredLinks} />
      )}
    </div>
  );
};

export default SearchInput;
