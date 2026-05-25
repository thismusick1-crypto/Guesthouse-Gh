import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-[hsl(152,46%,12%)] text-white/70 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-[hsl(43,74%,55%)] font-bold text-lg mb-3">Ghana Guesthouse Directory</h3>
            <p className="text-sm leading-relaxed text-white/60">
              The trusted guide to finding comfortable and affordable guesthouses across all regions of Ghana.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guesthouses" className="hover:text-[hsl(43,74%,55%)] transition-colors">Browse Guesthouses</Link></li>
              <li><Link href="/regions" className="hover:text-[hsl(43,74%,55%)] transition-colors">Browse by Region</Link></li>
              <li><Link href="/contact" className="hover:text-[hsl(43,74%,55%)] transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Popular Regions</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guesthouses?region=Greater+Accra" className="hover:text-[hsl(43,74%,55%)] transition-colors">Greater Accra</Link></li>
              <li><Link href="/guesthouses?region=Ashanti" className="hover:text-[hsl(43,74%,55%)] transition-colors">Ashanti</Link></li>
              <li><Link href="/guesthouses?region=Central" className="hover:text-[hsl(43,74%,55%)] transition-colors">Central Region</Link></li>
              <li><Link href="/guesthouses?region=Western" className="hover:text-[hsl(43,74%,55%)] transition-colors">Western Region</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-white/40">
          &copy; {new Date().getFullYear()} Ghana Guesthouse Directory. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
