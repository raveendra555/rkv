import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";
import { listHotels } from "@/services/hotel.service";
import { Navbar } from "@/components/layout/navbar";
import { SearchBar } from "@/components/hotels/search-bar";
import { HotelCard } from "@/components/hotels/hotel-card";
import { Button } from "@/components/ui/button";
import { Shield, Star, Clock, Award, ChevronRight } from "lucide-react";

const FEATURES = [
  {
    icon: <Shield className="h-6 w-6" />,
    title: "Secure Booking",
    desc: "256-bit SSL encryption and Stripe-powered payments keep your data safe.",
  },
  {
    icon: <Star className="h-6 w-6" />,
    title: "Verified Reviews",
    desc: "All reviews are from verified guests with confirmed stays.",
  },
  {
    icon: <Clock className="h-6 w-6" />,
    title: "Instant Confirmation",
    desc: "Receive booking confirmation and e-receipts in seconds.",
  },
  {
    icon: <Award className="h-6 w-6" />,
    title: "Best Price",
    desc: "We guarantee competitive rates across thousands of properties.",
  },
];

export default async function HomePage() {
  const [user, featuredResult] = await Promise.all([
    getCurrentUser(),
    listHotels(1, 6, { sortBy: "rating" }),
  ]);

  const featured = featuredResult.data;

  return (
    <div className="min-h-screen">
      <Navbar user={user} />

      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden luxury-gradient">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-luxury-red-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-luxury-red-800 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm mb-6">
              <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
              <span className="text-sm font-medium text-white">10,000+ Premium Hotels Worldwide</span>
            </div>
            <h1 className="text-5xl sm:text-6xl font-bold text-white leading-tight mb-6">
              Experience<br />
              <span className="text-luxury-red-400">Luxury</span> Beyond<br />
              Imagination
            </h1>
            <p className="text-lg text-white/70 mb-10 max-w-lg">
              Discover and book handpicked premium hotels across 150+ countries.
              From boutique gems to iconic landmarks.
            </p>
          </div>

          <SearchBar />

          <div className="mt-8 flex items-center gap-6">
            <div className="flex -space-x-2">
              {["E", "M", "J", "A", "R"].map((initial, i) => (
                <div
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-luxury-red-700 text-xs font-bold text-white"
                >
                  {initial}
                </div>
              ))}
            </div>
            <p className="text-sm text-white/70">
              Join <span className="text-white font-semibold">100,000+</span> happy travelers
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl bg-white p-6 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-luxury-red-50 text-luxury-red-700 mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      {featured.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Top Rated Hotels</h2>
                <p className="mt-1 text-gray-500">Handpicked luxury stays loved by our guests</p>
              </div>
              <Link href="/hotels">
                <Button variant="outline" size="sm">
                  View all <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="luxury-gradient py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Own a Hotel?</h2>
          <p className="text-lg text-white/70 mb-8 max-w-2xl mx-auto">
            Join thousands of hotel owners on LuxStay. List your property and reach
            millions of premium travellers worldwide.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register?role=ADMIN">
              <Button size="lg" className="bg-white text-luxury-red-700 hover:bg-gray-50">
                List Your Hotel
              </Button>
            </Link>
            <Link href="/hotels">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                Browse Hotels
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-luxury-black text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-luxury-red-700">
                  <Star className="h-4 w-4 text-white fill-white" />
                </div>
                <span className="text-lg font-bold">LuxStay</span>
              </div>
              <p className="text-sm text-gray-400">Premium hotel booking platform for discerning travelers.</p>
            </div>
            {[
              { title: "Company", links: ["About", "Careers", "Press", "Blog"] },
              { title: "Support", links: ["Help Center", "Contact", "Privacy", "Terms"] },
              { title: "Explore", links: ["Hotels", "Destinations", "Deals", "Reviews"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 border-t border-gray-800 pt-8 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} LuxStay. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
