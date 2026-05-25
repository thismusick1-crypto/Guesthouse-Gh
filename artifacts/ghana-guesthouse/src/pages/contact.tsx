export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-4">About Ghana Guesthouse Directory</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
          The trusted online directory connecting travellers to comfortable guesthouses across every region of Ghana.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-14">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Our Mission</h2>
          <p className="text-foreground/80 leading-relaxed mb-4">
            Ghana Guesthouse Directory was created to make it easy for travellers — both local and international — to find quality, affordable accommodation across Ghana without the hassle.
          </p>
          <p className="text-foreground/80 leading-relaxed">
            Every listing includes direct contact details, so you can call or WhatsApp guesthouses immediately. No booking fees, no middlemen — just direct connections.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Why Use Our Directory?</h2>
          <ul className="space-y-3">
            {[
              "Verified listings across all 16 regions of Ghana",
              "Direct phone and WhatsApp contact for every guesthouse",
              "Honest ratings and detailed descriptions",
              "Free to browse — no registration required",
              "Mobile-friendly for on-the-go searching",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-foreground/80">
                <span className="text-[hsl(43,74%,42%)] font-bold shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-[hsl(152,46%,18%)] text-white rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold mb-2">Want to List Your Guesthouse?</h2>
        <p className="text-white/70 mb-6 max-w-lg mx-auto">
          If you own or manage a guesthouse in Ghana and would like to be listed in our directory, please contact our admin team.
        </p>
        <a
          href="tel:+233201234567"
          className="inline-block bg-[hsl(43,74%,42%)] hover:bg-[hsl(43,74%,36%)] text-white font-bold px-8 py-3 rounded-xl transition-colors"
          data-testid="link-contact-admin"
        >
          Contact Us
        </a>
      </div>
    </div>
  );
}
