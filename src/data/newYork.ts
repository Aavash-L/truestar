import { siteConfig } from "@/data/siteConfig";
/**
 * New York expansion: every fact here must be confirmed by Mateo before launch.
 * Anything left null is simply not shown on the page; no placeholder text ever reaches customers.
 * Published 2026-12-04. The license block stays hidden while `license.number` is null; fill it in only once verified.
 */
export const newYork = {
  published: true,
  path: "/new-york-asbestos-removal",
  // Same host as every other page's canonical and the site-wide business schema (siteConfig.url).
  // Note: that host currently redirects to www; align the whole site in one separate change.
  canonicalHost: siteConfig.url,

  license: {
    // NY State Department of Labor asbestos handling license. The client chose not to display one;
    // leave null unless Mateo sends a verified certificate and asks for it to be shown.
    number: null as string | null,
    type: null as string | null, // e.g. "Asbestos Handling License (Contractor)"
    expires: null as string | null, // e.g. "June 30, 2027"
    verifyUrl: "https://dol.ny.gov/asbestos-control-bureau",
  },
  localCredentials: [] as { label: string; number: string }[], // county HIC numbers etc., if they apply
  insuranceStatement: null as string | null, // broker-confirmed wording only
  contactPerson: null as string | null, // e.g. "Mateo, owner"
  responseWindow: null as string | null, // e.g. "one business day"
  answeringHours: null as string | null, // e.g. "Mon–Sat, 8 AM – 5 PM"
  closeoutDocuments: null as string | null, // what True Star hands over at the end of a job
  testingArrangement: null as string | null, // who does surveys/testing (in-house, partner, referral)
  services: null as string[] | null, // approved NY materials; null shows the general scope sentence
  commercialTypes: null as string | null, // e.g. "offices, retail and multifamily buildings"
  // Verbatim Google review (full text visible in the Business Profile; reviewer's photos are labeled
  // "Exterior siding after asbestos removal"). Location isn't stated in the review, so none is claimed.
  testimonial: {
    quote: "Mateo was an absolute pleasure to work with! Great communication, fair and reasonable pricing, quality work. I highly recommend them!",
    author: "Patrick James",
    context: "Google review · asbestos siding removal",
    url: "https://www.google.com/search?hl=en-US&gl=us&q=True+Star+Contracting,+54+Hedden+Terrace,+North+Arlington,+NJ+07031&ludocid=15729902838892807638#lrd=0x89c255444fb59d13:0xda4bd74a979d45d6,1",
  } as { quote: string; author: string; context: string; url: string } | null,

  counties: [
    { name: "Westchester", communities: ["Yonkers", "New Rochelle", "Mount Vernon", "White Plains", "Pelham", "Scarsdale", "Eastchester", "Mamaroneck", "Greenburgh", "Tarrytown", "Ossining", "Peekskill", "Port Chester", "Rye", "Harrison", "Bronxville", "Larchmont"] },
    { name: "Rockland", communities: ["New City", "Suffern", "Pearl River", "Spring Valley", "Nyack", "Nanuet", "Clarkstown", "Orangetown", "Haverstraw", "Stony Point", "West Nyack", "Blauvelt", "Orangeburg", "Tappan"] },
    { name: "Nassau", communities: ["Levittown", "Hempstead", "Hicksville", "Wantagh", "Seaford", "Massapequa", "Rockville Centre", "Great Neck", "Garden City", "Freeport", "North Wantagh", "Valley Stream", "Elmont", "Franklin Square", "Merrick", "Bellmore"] },
    { name: "Suffolk", communities: ["Huntington", "Babylon", "Islip", "Smithtown", "Lindenhurst", "Deer Park", "Commack", "Bay Shore", "Brentwood", "Central Islip"] },
    { name: "Orange", communities: ["Newburgh", "Middletown", "Monroe", "Woodbury", "Goshen", "Port Jervis", "Cornwall", "Warwick", "Tuxedo", "Chester", "Washingtonville", "Montgomery", "Walden", "New Windsor", "Highland Falls"] },
  ],
  excludedBoroughs: ["Manhattan", "Brooklyn", "Queens", "the Bronx", "Staten Island"],

  // Real True Star job photos. All are New Jersey projects; project types come from the site's own
  // gallery captions. No further case-study details (town, date, quantities) are documented yet.
  photos: [
    { src: "/images/web/asbestos-popcorn-ceiling-removal.jpg", alt: "Sealed plastic containment inside a room during popcorn ceiling removal in New Jersey", projectType: "Popcorn ceiling removal", caption: "Popcorn ceiling removal inside sealed containment" },
    { src: "/images/web/asbestos-pipes-removal.jpg", alt: "Work area set up for asbestos pipe insulation removal in New Jersey", projectType: "Pipe insulation abatement", caption: "Pipe insulation abatement" },
    { src: "/images/web/asbestos-siding-removal.jpg", alt: "Plastic sheeting laid along the side of a house for asbestos siding removal in New Jersey", projectType: "Asbestos siding removal", caption: "Siding removal with ground protection" },
    { src: "/images/web/asbestos-tiles-removal-decon.jpg", alt: "Decontamination enclosure set up for asbestos floor tile removal in New Jersey", projectType: "Tile abatement with decon unit", caption: "Tile abatement with a decontamination unit" },
  ],
  photoRegion: "New Jersey",

  // Content still to confirm with Mateo before these can appear (kept off the page until then):
  // - testingArrangement: who performs NY surveys/testing. The "Do you provide testing?" FAQ is hidden until set.
  // - services: confirmed NY materials. Material cards appear only once listed here.
} as const;

export const NY_COUNTIES = newYork.counties.map((c) => c.name);
export type NyCounty = (typeof NY_COUNTIES)[number];

/** Site-wide links to the NY page (homepage banner, nav, footer). They appear once the page is
 *  published, or in a local preview build made with NEXT_PUBLIC_NY_PREVIEW=1, so nothing leaks early. */
export const showNyLinks = newYork.published || process.env.NEXT_PUBLIC_NY_PREVIEW === "1";
