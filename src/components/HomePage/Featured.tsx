import { Home, MapPin, Wifi, ShieldCheck, FileText, ClipboardCheck } from "lucide-react";

const features = [
  {
    icon: Home,
    title: "Diverse Property Listings",
    description: "Explore a wide range of accommodations, including rooms, hostels, PGs, flats, and co-living spaces, catering to various preferences and budgets.",
  },
  {
    icon: MapPin,
    title: "Prime Locations",
    description: "Our properties are strategically located near educational institutions, workplaces, and public transportation, ensuring convenience.",
  },
  {
    icon: Wifi,
    title: "Modern Amenities",
    description: "Enjoy facilities like high-speed internet, air conditioning, fully-equipped kitchens, and laundry services for a comfortable stay.",
  },
  {
    icon: ShieldCheck,
    title: "Enhanced Security",
    description: "We prioritize your safety with secure entry systems, surveillance cameras, and well-lit premises for a secure living environment.",
  },
  {
    icon: FileText,
    title: "Flexible Lease Options",
    description: "Offering various lease durations to accommodate short-term stays and long-term residencies, providing flexibility to suit your needs.",
  },
  {
    icon: ClipboardCheck,
    title: "Hassle-Free Booking",
    description: "Easily book your preferred rental online with a seamless and transparent process, ensuring a stress-free experience.",
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <section className="py-10 sm:py-14 md:py-16">
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-6 sm:mb-10 leading-tight">
        Our <span className="text-blue-600">Features</span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6 transition-shadow duration-200 hover:shadow-md"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mt-4 leading-snug">{feature.title}</h3>
              <p className="text-gray-600 mt-2 text-sm leading-relaxed">{feature.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturesSection;
