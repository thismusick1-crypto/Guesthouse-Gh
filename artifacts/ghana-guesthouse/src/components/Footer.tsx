import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-[hsl(220,80%,13%)] text-white/65 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[hsl(214,89%,52%)] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                GG
              </div>
              <h3 className="text-white font-bold text-base">Ghana Guesthouse Directory</h3>
            </div>
            <p className="text-sm leading-relaxed text-white/55">
              The trusted guide to finding comfortable and affordable guesthouses across all regions of Ghana.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guesthouses" className="hover:text-[hsl(38,92%,65%)] transition-colors">Browse Guesthouses</Link></li>
              <li><Link href="/regions" className="hover:text-[hsl(38,92%,65%)] transition-colors">Browse by Region</Link></li>
              <li><Link href="/contact" className="hover:text-[hsl(38,92%,65%)] transition-colors">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Popular Regions</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/guesthouses?region=Greater+Accra" className="hover:text-[hsl(38,92%,65%)] transition-colors">Greater Accra</Link></li>
              <li><Link href="/guesthouses?region=Ashanti" className="hover:text-[hsl(38,92%,65%)] transition-colors">Ashanti</Link></li>
              <li><Link href="/guesthouses?region=Central" className="hover:text-[hsl(38,92%,65%)] transition-colors">Central Region</Link></li>
              <li><Link href="/guesthouses?region=Western" className="hover:text-[hsl(38,92%,65%)] transition-colors">Western Region</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-xs text-white/35">
          &copy; {new Date().getFullYear()} Ghana Guesthouse Directory. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
