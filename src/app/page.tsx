"use client";
import React, { Suspense, useState, useEffect } from "react";
import Hero from "@/components/HomePage/Hero";
import Loading from "./loading";
import FeaturesSection from "@/components/HomePage/Featured";
import Footer from "@/components/global/Footer";
import Navbar from "@/components/global/Navbar";
import TestimonialSlider from "@/components/HomePage/Testimonials";
import {
  PropertyCard,
  PropertyCardSkeleton,
  type HomeApartment,
} from "@/components/HomePage/PropertyCard";
import axios from "axios";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Headphones,
  Home as HomeIcon,
  IndianRupee,
  ShieldCheck,
} from "lucide-react";
import { MdBedroomParent, MdApartment, MdHotel, MdStorefront } from "react-icons/md";
import { BsHouseDoor } from "react-icons/bs";
import { FaUsers } from "react-icons/fa";

/** How many listings to preview per category on the home page. */
const PREVIEW_COUNT = 6;

const categories = [
  { name: "ROOM", icon: MdBedroomParent },
  { name: "HOSTEL", icon: MdHotel },
  { name: "PG", icon: BsHouseDoor },
  { name: "FLAT", icon: MdApartment },
  { name: "CO-LIVING", icon: FaUsers },
  { name: "SHOP", icon: MdStorefront },
];

const highlights = [
  {
    icon: Building2,
    title: "Wide Range of Properties",
    description: "From budget-friendly PGs to spacious flats, find exactly what you need",
  },
  {
    icon: BadgeCheck,
    title: "Verified Listings",
    description: "All properties are verified and authenticated for your peace of mind",
  },
  {
    icon: IndianRupee,
    title: "Transparent Pricing",
    description: "Competitive pricing with clear costs and no hidden fees",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Our dedicated team is always ready to assist you with any queries",
  },
];

function Home() {
  const [selectedCategory, setSelectedCategory] = useState("ROOM");
  const [categoryData, setCategoryData] = useState<Record<string, HomeApartment[]>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const hasFetchedRef = React.useRef<Record<string, boolean>>({});

  // Fetch data for a specific category only once
  const fetchCategoryData = React.useCallback(async (category: string) => {
    if (hasFetchedRef.current[category]) {
      return;
    }
    hasFetchedRef.current[category] = true;
    setLoading(true);

    try {
      const response = await axios.get(
        `/api/aparment/getApartment?category=${category}`
      );

      const sortedData = (response.data.data as HomeApartment[]).sort(
        (a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0)
      );

      setCategoryData((prev) => ({ ...prev, [category]: sortedData }));
    } catch (error) {
      console.error("Error fetching data:", error);
      // Set empty array on error to prevent retry
      setCategoryData((prev) => ({ ...prev, [category]: [] }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryData("ROOM");
  }, [fetchCategoryData]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    fetchCategoryData(category);
  };

  const filteredData = categoryData[selectedCategory] || [];
  // Treat "not fetched yet" as loading so the empty state doesn't flash on first paint.
  const isLoading = loading || !(selectedCategory in categoryData);

  return (
    <Suspense fallback={<Loading />}>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen w-full min-w-0 flex flex-col overflow-x-hidden">
          <Navbar />
          <Hero />
          <div className="bg-gray-50">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 md:py-16">
              {/* Category Section */}
              <section className="mb-8 sm:mb-12">
                <h2 className="text-[1.625rem] leading-tight sm:text-3xl md:text-4xl font-bold text-center mb-3 px-1 text-gray-900">
                  Find Your <span className="text-blue-600">Perfect Space</span>
                </h2>
                <p className="text-center text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                  Browse through our curated collection of properties
                </p>

                {/* Category Buttons */}
                <div className="-mx-4 px-4 mb-8 sm:mb-10">
                  <div
                    role="tablist"
                    aria-label="Property categories"
                    className="flex md:flex-wrap md:justify-center gap-3 overflow-x-auto pb-2 snap-x scrollbar-hide"
                  >
                    {categories.map((category) => {
                      const Icon = category.icon;
                      const active = selectedCategory === category.name;
                      return (
                        <button
                          key={category.name}
                          role="tab"
                          aria-selected={active}
                          onClick={() => handleCategoryChange(category.name)}
                          className={`snap-start shrink-0 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                            active
                              ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                              : "bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:text-blue-700"
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden />
                          {category.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cards Grid */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedCategory}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6"
                  >
                    {isLoading
                      ? Array.from({ length: PREVIEW_COUNT }, (_, i) => (
                          <PropertyCardSkeleton key={i} />
                        ))
                      : filteredData
                          .slice(0, PREVIEW_COUNT)
                          .map((apartment) => (
                            <PropertyCard key={apartment._id} apartment={apartment} />
                          ))}
                  </motion.div>
                </AnimatePresence>

                {/* See All Link */}
                {!isLoading && filteredData.length > 0 && (
                  <div className="text-center mt-10">
                    <Link
                      href={`/category?category=${selectedCategory}`}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-8 text-sm sm:text-base bg-blue-600 text-white font-semibold rounded-full shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 max-w-full"
                    >
                      View All {selectedCategory} Properties
                      <ArrowRight className="w-5 h-5" aria-hidden />
                    </Link>
                  </div>
                )}

                {/* No Data Message */}
                {!isLoading && filteredData.length === 0 && (
                  <div className="text-center py-16 sm:py-20">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <HomeIcon className="h-8 w-8" aria-hidden />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">
                      No properties found
                    </h3>
                    <p className="text-gray-500">
                      Check back soon for new {selectedCategory} listings!
                    </p>
                  </div>
                )}
              </section>

              {/* Everything You Need Section */}
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="my-10 sm:my-16"
              >
                <div className="text-center mb-6 sm:mb-8 px-1">
                  <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3 text-gray-900 leading-snug">
                    Everything You Need to{" "}
                    <span className="text-blue-600">Find Your Perfect Home</span>
                  </h2>
                  <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                    From searching to settling in, we provide all the tools and support you need
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Large Card - Top Left */}
                  <div className="relative md:row-span-2 h-[220px] sm:h-[240px] md:h-auto rounded-2xl overflow-hidden group shadow-sm">
                    <Image
                      src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2070"
                      alt="Easy Property Search"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/25 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 sm:p-6 text-white">
                      <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1 sm:mb-2">Easy Property Search</h3>
                      <p className="text-gray-200 text-sm leading-relaxed">
                        Browse verified properties with advanced filters
                      </p>
                    </div>
                  </div>

                  {/* Top Right Card */}
                  <div className="relative h-[170px] sm:h-[190px] rounded-2xl overflow-hidden group shadow-sm">
                    <Image
                      src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2073"
                      alt="Instant Booking"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/25 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 sm:p-6 text-white">
                      <h3 className="text-base sm:text-lg md:text-xl font-bold mb-1">Instant Booking</h3>
                      <p className="text-gray-200 text-sm leading-relaxed">
                        Book your favorite property with just a few clicks
                      </p>
                    </div>
                  </div>

                  {/* Bottom Right Card */}
                  <div className="relative h-[170px] sm:h-[190px] rounded-2xl overflow-hidden group shadow-sm">
                    <Image
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=2088"
                      alt="Dedicated Support"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/25 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-4 sm:p-6 text-white">
                      <h3 className="text-base sm:text-lg md:text-xl font-bold mb-1">Dedicated Support</h3>
                      <p className="text-gray-200 text-sm leading-relaxed">
                        24/7 expert assistance for your rental journey
                      </p>
                    </div>
                  </div>

                  {/* Bottom Card - Full Width */}
                  <div className="relative md:col-span-2 h-[200px] sm:h-[180px] rounded-2xl overflow-hidden group shadow-sm">
                    <Image
                      src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=2070"
                      alt="Secure Booking"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="100vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/60 to-transparent" />
                    <div className="absolute inset-0 flex items-center p-4 sm:p-6 md:p-8">
                      <div className="flex items-start sm:items-center gap-3 sm:gap-6">
                        <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center text-white border border-white/25">
                          <ShieldCheck className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1 sm:mb-2 text-white">Secure Booking</h3>
                          <p className="text-gray-200 text-sm leading-relaxed">
                            Book with confidence using our secure payment system and verified property listings
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Why Choose Us Section */}
              <motion.section
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="my-12 sm:my-20"
              >
                <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="grid grid-cols-1 lg:grid-cols-2">
                    <div className="relative h-[240px] sm:h-[320px] md:h-[400px] lg:h-auto lg:min-h-[420px]">
                      <Image
                        src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070"
                        alt="Bright, furnished living room"
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                      />
                    </div>

                    <div className="p-5 sm:p-8 lg:p-12 flex flex-col justify-center">
                      <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-5 sm:mb-6 leading-snug text-gray-900">
                        Discover What <span className="text-blue-600">Sets Us Apart</span>
                      </h2>

                      <ul className="space-y-4 sm:space-y-5">
                        {highlights.map((feature) => {
                          const Icon = feature.icon;
                          return (
                            <li key={feature.title} className="flex items-start gap-3 sm:gap-4">
                              <div className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                <Icon className="h-5 w-5" aria-hidden />
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-0.5">
                                  {feature.title}
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed">
                                  {feature.description}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>

                      <button
                        onClick={() => router.push("/about")}
                        className="mt-6 sm:mt-8 px-6 py-3.5 sm:px-8 text-sm sm:text-base bg-blue-600 text-white font-semibold rounded-full shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 w-full sm:w-fit inline-flex justify-center"
                      >
                        Learn More About Us
                      </button>
                    </div>
                  </div>
                </div>
              </motion.section>

              <FeaturesSection />
              <TestimonialSlider />
            </div>
          </div>
          <Footer />
        </div>
      </MotionConfig>
    </Suspense>
  );
}

export default Home;
