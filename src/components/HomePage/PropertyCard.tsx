"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, MapPin, ImageOff, ArrowRight } from "lucide-react";

export interface HomeApartment {
  _id: string;
  price: number;
  category: string;
  location: string;
  image_urls?: string[];
  averageRating?: number;
}

const priceFormatter = new Intl.NumberFormat("en-IN");

export function PropertyCard({ apartment }: { apartment: HomeApartment }) {
  const image = apartment.image_urls?.[0];
  const rating = apartment.averageRating ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Link
        href={`/apartment?apartmentID=${apartment._id}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
          {image ? (
            <Image
              src={image}
              alt={`${apartment.category} in ${apartment.location}`}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <ImageOff className="h-10 w-10" aria-hidden />
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800 shadow-sm">
            {apartment.category}
          </span>

          {rating > 0 && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-gray-800 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
          <h3 className="text-xl font-bold text-gray-900">
            ₹{priceFormatter.format(apartment.price)}
            <span className="ml-1 text-sm font-normal text-gray-500">/month</span>
          </h3>

          <p className="flex items-start gap-1.5 text-sm text-gray-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden />
            <span className="line-clamp-2">{apartment.location}</span>
          </p>

          <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-blue-600">
            View details
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="aspect-[4/3] w-full animate-pulse bg-gray-200" />
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="h-6 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="mt-3 h-4 w-1/4 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}
