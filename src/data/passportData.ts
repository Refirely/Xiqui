/**
 * ============================================================================
 * XIQUI'S 25TH ANNIVERSARY LUXURY TRAVEL PASSPORT — MASTER CONFIG FILE
 * Gifted with love by Ganesh to his best friend Francisca "Xiqui" Rito
 * ============================================================================
 * Edit this file to customize photos, captions, bio details, or country notes!
 */

export interface PortugalMemoryCard {
  id: string;
  /** Tag reference for easy searching: [PHOTO_1_URL] through [PHOTO_6_URL] */
  placeholderTag: string;
  /** Replace photoUrl below with your own uploaded image path or URL */
  photoUrl: string;
  locationPin: string;
  scratchHint: string;
  dateStamp: string;
  title: string;
  caption: string;
  coordinates: string;
}

/**
 * ============================================================================
 * 1. OUR PORTUGAL MEMORIES (GANESH & XIQUI) — PHOTO & CAPTION CONFIGURATION
 * ============================================================================
 * Easily drop in your real photos by replacing `photoUrl` for each card below:
 * - Card 1: [PHOTO_1_URL]
 * - Card 2: [PHOTO_2_URL]
 * - Card 3: [PHOTO_3_URL]
 * - Card 4: [PHOTO_4_URL]
 * - Card 5: [PHOTO_5_URL]
 * - Card 6: [PHOTO_6_URL]
 */
export const PORTUGAL_MEMORIES: PortugalMemoryCard[] = [
  {
    id: 'memory-1',
    placeholderTag: '[PHOTO_1_URL]',
    // [PHOTO_1_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_lisbon_miradouro_1796740738537.jpg',
    locationPin: 'Miradouro de Santa Luzia, Lisboa',
    scratchHint: 'Scratch to reveal: Lisbon Memory #1',
    dateStamp: 'LIS • GOLDEN HOUR',
    title: 'Above the Terracotta Rooftops with You',
    caption:
      'Golden light hitting the azulejos while you (Xiqui) effortlessly turned a casual Lisbon sunset with me into an editorial lookbook shoot—and somehow knew half the people at the viewpoint.',
    coordinates: '38.7116° N, 9.1303° W',
  },
  {
    id: 'memory-2',
    placeholderTag: '[PHOTO_2_URL]',
    // [PHOTO_2_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_sintra_palace_1796740845160.jpg',
    locationPin: 'Quinta da Regaleira & Sintra Hills',
    scratchHint: 'Scratch to reveal: Our Sintra Escape',
    dateStamp: 'SIN • MIST & PALACES',
    title: 'Fairytale Architecture in Sintra',
    caption:
      'Wandering through Romanticist stone arches and misty palace gardens together—the exact kind of historic grandeur that matches your architectural standards, Xiqui.',
    coordinates: '38.7963° N, 9.3960° W',
  },
  {
    id: 'memory-3',
    placeholderTag: '[PHOTO_3_URL]',
    // [PHOTO_3_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_cascais_coast_1796740727183.jpg',
    locationPin: 'Cascais & Cabo da Roca Coastline',
    scratchHint: 'Scratch to reveal: Golden Hour Viewpoint',
    dateStamp: 'CAS • ATLANTIC BREEZE',
    title: 'Where the Continent Meets the Ocean',
    caption:
      'Salt air, dramatic limestone cliffs, and nonstop laughter along the Cascais coast. Even the Atlantic waves knew they were in your VIP company.',
    coordinates: '38.6968° N, 9.4207° W',
  },
  {
    id: 'memory-4',
    placeholderTag: '[PHOTO_4_URL]',
    // [PHOTO_4_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_alfama_evening_1796740726014.jpg',
    locationPin: 'Alfama & Chiado Gallery District',
    scratchHint: 'Scratch to reveal: Late-Night Lisbon Stroll',
    dateStamp: 'ALF • EVENING GLOW',
    title: 'Cobblestones, Galleries & Endless Stories',
    caption:
      'Getting happily lost down glowing cobblestone alleys in Alfama with you—stopping to admire every antique jewelry window and hidden gallery along the way.',
    coordinates: '38.7123° N, 9.1292° W',
  },
  {
    id: 'memory-5',
    placeholderTag: '[PHOTO_5_URL]',
    // [PHOTO_5_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_champagne_terrace_1796740723600.jpg',
    locationPin: 'Príncipe Real Sunlit Terrace',
    scratchHint: 'Scratch to reveal: Champagne & Pastéis Toast',
    dateStamp: 'LIS • VIP TOAST',
    title: 'Filigrana Gold & Warm Pastéis de Nata',
    caption:
      'Chilled coupes on a sunny Lisbon terrace, plotting the next ten countries on our list while celebrating the best friendship—from Lisbon to Shanghai and soon India.',
    coordinates: '38.7161° N, 9.1486° W',
  },
  {
    id: 'memory-6',
    placeholderTag: '[PHOTO_6_URL]',
    // [PHOTO_6_URL] — Replace with your own photo URL or path in /src/assets/images/
    photoUrl: '/src/assets/images/portugal_arrabida_beach_1796740735541.jpg',
    locationPin: 'Serra da Arrábida & Comporta Coast',
    scratchHint: 'Scratch to reveal: Secret Emerald Cove',
    dateStamp: 'ARR • QUIET LUXURY',
    title: 'Pure Quiet Luxury by the Water',
    caption:
      'Crystal-clear turquoise water framed by pine hills—proof that no matter how many 54-country stamps fill your passport, Xiqui, our Portugal memories remain undefeated. — Ganesh',
    coordinates: '38.4810° N, 8.9794° W',
  },
];

/**
 * ============================================================================
 * 2. PASSPORT COVER & BIO CONFIGURATION (FROM GANESH TO XIQUI)
 * ============================================================================
 */
export const PASSPORT_BIO = {
  fullName: 'Francisca Rito',
  nickname: 'Xiqui',
  holderLine: 'Francisca Rito ("Xiqui" — You!)',
  portraitUrl: '/assets/aistudio/Xiqui2_e2fd4203.jpeg',
  crestFUrl: '/assets/aistudio/Gemini_Generated_Image_bwmblbwmblbwmblb_42526705.jpeg',
  nationality: 'PORTUGUESA 🇵🇹 (República Portuguesa)',
  currentResidence: 'Shanghai, China 🇨🇳',
  giftedBy: 'Ganesh (Your Best Friend)',
  dateOfBirth: '10 DEC 2001',
  editionDate: '10 DEC 2026',
  editionLabel: '10 DEC 2001 — Official 25th Birthday Edition (10 DEC 2026)',
  passportNumber: 'XIQUI-25-LUX-54',
  titleRank:
    'Chief Global Explorer, Art Connoisseur, Fine Jewelry Enthusiast & Undisputed Queen of Networking',
  coverDedication:
    'Happy 25th Birthday, Xiqui! A quarter-century of you turning airports into runways, museums into living rooms, and random strangers into lifelong connections. From your Portuguese roots to your life in Shanghai, here’s to the person I care about most—may your next 25 years bring you even more gold stamps, sparkling jewelry boxes, and zero economy middle seats. — With all my love, Ganesh',
  tab1BannerQuote:
    '25 years old and you are already 54 flags deep, Xiqui—most people collect fridge magnets, you collect entire continents, gallery openings, and international contacts. — Ganesh',
  portugalFriendshipNote:
    'Xiqui, even while you’re conquering Shanghai and the rest of the globe, Portugal isn’t just Flag #01 on your map—from sun-drenched miradouros in Lisbon to windy cliffs in Cascais and hidden palace gardens in Sintra, it’s the home base of my absolute favorite memories with you. — Ganesh',
};

/**
 * ============================================================================
 * 3. XIQUI'S 54 VISITED COUNTRIES / TERRITORIES WITH LUXURY, ART & JEWELRY NOTES
 * ============================================================================
 */
export interface VisitedCountry {
  code: string;
  isoNumeric: string;
  name: string;
  flag: string;
  region: 'Europe' | 'Asia, Middle East, Africa & Caribbean';
  coordinates: [number, number]; // [lon, lat]
  stampCode: string;
  artNote: string;
  jewelryLuxuryNote: string;
  xiquiVibe: string;
}

export const VISITED_COUNTRIES: VisitedCountry[] = [
  // --- EUROPE ---
  {
    code: 'PRT',
    isoNumeric: '620',
    name: 'Portugal',
    flag: '🇵🇹',
    region: 'Europe',
    coordinates: [-9.1393, 38.7223],
    stampCode: 'LIS • PRT • 01',
    artNote: 'Hand-painted Azulejo tile facades, Calouste Gulbenkian Museum, & Manueline limestone cloisters.',
    jewelryLuxuryNote: 'Coração de Viana traditional 24k gold Filigrana filigree woven by master Portuguese artisans.',
    xiquiVibe: 'Your beloved Portuguese homeland, Xiqui—where every rooftop has a view and every street holds our best memories together.',
  },
  {
    code: 'ESP',
    isoNumeric: '724',
    name: 'Spain',
    flag: '🇪🇸',
    region: 'Europe',
    coordinates: [-3.7038, 40.4168],
    stampCode: 'MAD • ESP • 02',
    artNote: 'Museo del Prado masterpieces, Gaudí’s organic modernism in Barcelona, & Reina Sofía.',
    jewelryLuxuryNote: 'Damascene 24k gold inlay craft & Paseo de Gràcia high-jewelry ateliers.',
    xiquiVibe: 'Late dinners at 11 PM and you walking out of museums with three new best friends.',
  },
  {
    code: 'FRA',
    isoNumeric: '250',
    name: 'France',
    flag: '🇫🇷',
    region: 'Europe',
    coordinates: [2.3522, 48.8566],
    stampCode: 'CDG • FRA • 03',
    artNote: 'Fondation Louis Vuitton, Musée d’Orsay impressionism, & Left Bank private gallery vernissages.',
    jewelryLuxuryNote: 'Place Vendôme Haute Joaillerie—the spiritual home of high diamond setting and archival tiaras.',
    xiquiVibe: 'You inspecting high-jewelry vitrines at Place Vendôme like you’re curating your next birthday wishlist.',
  },
  {
    code: 'DEU',
    isoNumeric: '276',
    name: 'Germany',
    flag: '🇩🇪',
    region: 'Europe',
    coordinates: [13.405, 52.52],
    stampCode: 'BER • DEU • 04',
    artNote: 'Berlin Museum Island, Bauhaus architectural clarity, & edgy contemporary Kunstraum spaces.',
    jewelryLuxuryNote: 'Glashütte precision horology & Pforzheim goldsmithing heritage.',
    xiquiVibe: 'You effortlessly blending into gallery openings from Mitte to Munich.',
  },
  {
    code: 'BEL',
    isoNumeric: '056',
    name: 'Belgium',
    flag: '🇧🇪',
    region: 'Europe',
    coordinates: [4.3517, 50.8503],
    stampCode: 'BRU • BEL • 05',
    artNote: 'Victor Horta Art Nouveau townhouses, Magritte surrealism, & Royal Museums of Fine Arts.',
    jewelryLuxuryNote: 'Antwerp’s historic Diamond Quarter—five centuries of master diamond cutting.',
    xiquiVibe: 'You came for the Art Nouveau facades and stayed for the Antwerp diamond lore.',
  },
  {
    code: 'GBR',
    isoNumeric: '826',
    name: 'United Kingdom / England',
    flag: '🇬🇧',
    region: 'Europe',
    coordinates: [-0.1276, 51.5072],
    stampCode: 'LHR • GBR • 06',
    artNote: 'Tate Modern turbine hall installations, Victoria & Albert Jewelry Gallery, & Mayfair art houses.',
    jewelryLuxuryNote: 'New Bond Street flagship maisons & royal gemstone archives.',
    xiquiVibe: 'Turning Mayfair gallery hops and afternoon tea into your personal masterclass in networking.',
  },
  {
    code: 'IRL',
    isoNumeric: '372',
    name: 'Ireland',
    flag: '🇮🇪',
    region: 'Europe',
    coordinates: [-6.2603, 53.3498],
    stampCode: 'DUB • IRL • 07',
    artNote: 'Trinity College Long Room & illuminated calligraphic treasures of the Book of Kells.',
    jewelryLuxuryNote: 'Connemara marble & Celtic gold Claddagh craftsmanship.',
    xiquiVibe: 'You matching the legendary Irish gift of conversation word for word.',
  },
  {
    code: 'ITA',
    isoNumeric: '380',
    name: 'Italy',
    flag: '🇮🇹',
    region: 'Europe',
    coordinates: [12.4964, 41.9028],
    stampCode: 'FCO • ITA • 08',
    artNote: 'Uffizi Renaissance masterpieces in Florence, Venice Biennale pavilions, & Roman palazzos.',
    jewelryLuxuryNote: 'Ponte Vecchio goldsmith ateliers, Vicenza gold, & Venetian Murano glass art.',
    xiquiVibe: 'You living la dolce vita like an Italian countess with a private pass to every palazzo.',
  },
  {
    code: 'NLD',
    isoNumeric: '528',
    name: 'Netherlands',
    flag: '🇳🇱',
    region: 'Europe',
    coordinates: [4.9041, 52.3676],
    stampCode: 'AMS • NLD • 09',
    artNote: 'Rijksmuseum Dutch Masters, Vermeer light studies, & Stedelijk contemporary design.',
    jewelryLuxuryNote: 'Royal Coster diamond polishing heritage along the Amsterdam canals.',
    xiquiVibe: 'Canal-side strolls and admiring masterpieces at Museumplein.',
  },
  {
    code: 'AUT',
    isoNumeric: '040',
    name: 'Austria',
    flag: '🇦🇹',
    region: 'Europe',
    coordinates: [16.3738, 48.2082],
    stampCode: 'VIE • AUT • 10',
    artNote: 'Gustav Klimt’s gold-leaf masterpieces at the Belvedere & Vienna Secession architecture.',
    jewelryLuxuryNote: 'Imperial Habsburg court jewelers (Köchert) & crystalline craftsmanship.',
    xiquiVibe: 'Klimt’s golden phase was practically painted to match your aesthetic, Xiqui.',
  },
  {
    code: 'LUX',
    isoNumeric: '442',
    name: 'Luxembourg',
    flag: '🇱🇺',
    region: 'Europe',
    coordinates: [6.1296, 49.6116],
    stampCode: 'LUX • LUX • 11',
    artNote: 'MUDAM Grand Duke Jean Museum of Modern Art designed by I.M. Pei.',
    jewelryLuxuryNote: 'Grand Ducal private banking elegance & bespoke European watch boutiques.',
    xiquiVibe: 'Small grand duchy, big quiet-luxury energy.',
  },
  {
    code: 'CHE',
    isoNumeric: '756',
    name: 'Switzerland',
    flag: '🇨🇭',
    region: 'Europe',
    coordinates: [8.5417, 47.3769],
    stampCode: 'ZRH • CHE • 12',
    artNote: 'Art Basel, Fondation Beyeler, & Kunsthaus Zürich.',
    jewelryLuxuryNote: 'Geneva Rue du Rhône Haute Horlogerie & high-complication jewelry timepieces.',
    xiquiVibe: 'Where art collecting, Swiss watchmaking, and alpine views meet your standards.',
  },
  {
    code: 'DNK',
    isoNumeric: '208',
    name: 'Denmark',
    flag: '🇩🇰',
    region: 'Europe',
    coordinates: [12.5683, 55.6761],
    stampCode: 'CPH • DNK • 13',
    artNote: 'Louisiana Museum of Modern Art overlooking the Øresund coast & Danish modernist design.',
    jewelryLuxuryNote: 'Georg Jensen sculptural sterling silver & minimalist Nordic gold.',
    xiquiVibe: 'Scandi architecture, waterfront galleries, and your effortless street style.',
  },
  {
    code: 'FIN',
    isoNumeric: '246',
    name: 'Finland',
    flag: '🇫🇮',
    region: 'Europe',
    coordinates: [24.9384, 60.1699],
    stampCode: 'HEL • FIN • 14',
    artNote: 'Alvar Aalto organic modernism, Amos Rex subterranean art spaces, & Kiasma.',
    jewelryLuxuryNote: 'Lapponia sculptural gold inspired by Arctic ice and subarctic nature.',
    xiquiVibe: 'Warming up the Nordic cool with your Portuguese charm.',
  },
  {
    code: 'VAT',
    isoNumeric: '336',
    name: 'Vatican City',
    flag: '🇻🇦',
    region: 'Europe',
    coordinates: [12.4534, 41.9029],
    stampCode: 'VAT • VAT • 15',
    artNote: 'Sistine Chapel frescoes, Raphael Rooms, & the spiral Bramante Staircase.',
    jewelryLuxuryNote: 'Centuries of Renaissance papal micromosaics, cameos, and goldsmith reliquaries.',
    xiquiVibe: 'Even the smallest sovereign state on Earth couldn’t escape your art itinerary.',
  },
  {
    code: 'HUN',
    isoNumeric: '348',
    name: 'Hungary',
    flag: '🇭🇺',
    region: 'Europe',
    coordinates: [19.0402, 47.4979],
    stampCode: 'BUD • HUN • 16',
    artNote: 'Hungarian National Gallery in Buda Castle & ornate Art Nouveau thermal bath architecture.',
    jewelryLuxuryNote: 'Zsolnay eosin-glazed porcelain & Danube pearl-set gold.',
    xiquiVibe: 'Golden nighttime views across the Danube that rival your jewelry box.',
  },
  {
    code: 'SVK',
    isoNumeric: '703',
    name: 'Slovakia',
    flag: '🇸🇰',
    region: 'Europe',
    coordinates: [17.1077, 48.1486],
    stampCode: 'BTS • SVK • 17',
    artNote: 'Danubiana Meulensteen Art Museum set on a dramatic peninsula in the Danube River.',
    jewelryLuxuryNote: 'Central European garnet & hand-engraved silver filigree.',
    xiquiVibe: 'Checking off Central European capitals like a true global citizen.',
  },
  {
    code: 'CZE',
    isoNumeric: '203',
    name: 'Czech Republic',
    flag: '🇨🇿',
    region: 'Europe',
    coordinates: [14.4378, 50.0755],
    stampCode: 'PRG • CZE • 18',
    artNote: 'Alphonse Mucha Art Nouveau posters, Lobkowicz Palace collections, & Prague Baroque spires.',
    jewelryLuxuryNote: 'Deep crimson Bohemian garnets & hand-cut Moser crystal.',
    xiquiVibe: 'Walking across Charles Bridge at dawn with pure main-character energy.',
  },
  {
    code: 'POL',
    isoNumeric: '616',
    name: 'Poland',
    flag: '🇵🇱',
    region: 'Europe',
    coordinates: [21.0122, 52.2297],
    stampCode: 'WAW • POL • 19',
    artNote: 'Czartoryski Museum in Kraków (home to Da Vinci’s Lady with an Ermine) & MOCAK.',
    jewelryLuxuryNote: 'Baltic golden amber set in contemporary bespoke silver and gold.',
    xiquiVibe: 'Historic royal squares and your deep appreciation for culture.',
  },
  {
    code: 'UKR',
    isoNumeric: '804',
    name: 'Ukraine',
    flag: '🇺🇦',
    region: 'Europe',
    coordinates: [30.5234, 50.4501],
    stampCode: 'IEV • UKR • 20',
    artNote: 'Golden-domed St. Sophia’s Cathedral mosaics & PinchukArtCentre contemporary exhibitions.',
    jewelryLuxuryNote: 'Ancient Scythian gold pectorals & intricate Kyivan enamel work.',
    xiquiVibe: 'Unforgettable heritage, golden domes, and heartfelt human connections.',
  },
  {
    code: 'LTU',
    isoNumeric: '440',
    name: 'Lithuania',
    flag: '🇱🇹',
    region: 'Europe',
    coordinates: [25.2797, 54.6872],
    stampCode: 'VNO • LTU • 21',
    artNote: 'MO Museum in Vilnius (designed by Studio Libeskind) & Vilnius Baroque Old Town.',
    jewelryLuxuryNote: 'Rare white and honey Baltic amber high craft.',
    xiquiVibe: 'Discovering Baltic contemporary art gems before anyone else.',
  },
  {
    code: 'LVA',
    isoNumeric: '428',
    name: 'Latvia',
    flag: '🇱🇻',
    region: 'Europe',
    coordinates: [24.1052, 56.9496],
    stampCode: 'RIX • LVA • 22',
    artNote: 'Riga’s extraordinary Jugendstil (Art Nouveau) district on Alberta iela & Latvian National Museum of Art.',
    jewelryLuxuryNote: 'Namejs braided silver and gold heritage rings.',
    xiquiVibe: 'Admiring over 800 Art Nouveau buildings in a single city.',
  },
  {
    code: 'EST',
    isoNumeric: '233',
    name: 'Estonia',
    flag: '🇪🇪',
    region: 'Europe',
    coordinates: [24.7536, 59.437],
    stampCode: 'TLL • EST • 23',
    artNote: 'Kumu Art Museum & Fotografiska Tallinn in the creative Telliskivi quarter.',
    jewelryLuxuryNote: 'Nordic-Baltic minimalist silver brooches and studio jewelry.',
    xiquiVibe: 'Completing your full Baltic trio with style.',
  },
  {
    code: 'BGR',
    isoNumeric: '100',
    name: 'Bulgaria',
    flag: '🇧🇬',
    region: 'Europe',
    coordinates: [23.3219, 42.6977],
    stampCode: 'SOF • BGR • 24',
    artNote: 'Plovdiv Roman Amphitheatre, painted Revival houses, & National Gallery in Sofia.',
    jewelryLuxuryNote: 'Ancient Thracian 24k gold treasures & Valley of Roses botanical essences.',
    xiquiVibe: 'Uncovering 6,000-year-old gold history in the heart of the Balkans.',
  },
  {
    code: 'ROU',
    isoNumeric: '642',
    name: 'Romania',
    flag: '🇷🇴',
    region: 'Europe',
    coordinates: [26.1025, 44.4268],
    stampCode: 'OTP • ROU • 25',
    artNote: 'Romanian Athenaeum frescoes, Peleș Castle neo-Renaissance halls, & Brâncuși modernist sculpture.',
    jewelryLuxuryNote: 'Carpathian gold work & Transylvanian royal silver.',
    xiquiVibe: 'Belle Époque Bucharest boulevards and fairytale Carpathian castles.',
  },
  {
    code: 'GEO',
    isoNumeric: '268',
    name: 'Georgia',
    flag: '🇬🇪',
    region: 'Europe',
    coordinates: [44.8271, 41.7151],
    stampCode: 'TBS • GEO • 26',
    artNote: 'Tbilisi carved wooden balconies, Niko Pirosmani paintings, & avant-garde Caucasus galleries.',
    jewelryLuxuryNote: 'Minankari—medieval Georgian cloisonné enamel inlaid in fine gold and silver.',
    xiquiVibe: 'Falling for Tbilisi’s creative energy, ancient wine culture, and Minankari enamel jewelry.',
  },
  {
    code: 'MLT',
    isoNumeric: '470',
    name: 'Malta',
    flag: '🇲🇹',
    region: 'Europe',
    coordinates: [14.5146, 35.8989],
    stampCode: 'MLA • MLT • 27',
    artNote: 'Caravaggio’s monumental masterworks inside St. John’s Co-Cathedral in Valletta.',
    jewelryLuxuryNote: 'Maltese Cross 18k gold filigree—a Mediterranean cousin to Portuguese filigrana.',
    xiquiVibe: 'Honey-colored limestone palazzos and Mediterranean yacht views.',
  },
  {
    code: 'HRV',
    isoNumeric: '191',
    name: 'Croatia',
    flag: '🇭🇷',
    region: 'Europe',
    coordinates: [16.4402, 43.5081],
    stampCode: 'DBV • HRV • 28',
    artNote: 'Ivan Meštrović Gallery in Split & Dubrovnik’s marble-paved Renaissance walls.',
    jewelryLuxuryNote: 'Konavle gold hoop earrings & Adriatic red coral set in yellow gold.',
    xiquiVibe: 'Sun-bleached marble streets and sapphire Adriatic waters.',
  },
  {
    code: 'SVN',
    isoNumeric: '705',
    name: 'Slovenia',
    flag: '🇸🇮',
    region: 'Europe',
    coordinates: [14.5058, 46.0569],
    stampCode: 'LJU • SVN • 29',
    artNote: 'Jože Plečnik’s poetic bridges and colonnades along the Ljubljanica River.',
    jewelryLuxuryNote: 'Idrija lace-inspired fine gold jewelry & Alpine crystal.',
    xiquiVibe: 'Emerald Lake Bled views and Ljubljana’s intimate café culture.',
  },
  {
    code: 'MNE',
    isoNumeric: '499',
    name: 'Montenegro',
    flag: '🇲🇪',
    region: 'Europe',
    coordinates: [18.7712, 42.4247],
    stampCode: 'TIV • MNE • 30',
    artNote: 'Venetian palazzos of Kotor Bay & Our Lady of the Rocks island frescoes.',
    jewelryLuxuryNote: 'Porto Montenegro superyacht boutiques & Adriatic gold embroidery.',
    xiquiVibe: 'Fjord-like mountains meeting superyacht glamour in Kotor Bay.',
  },
  {
    code: 'BIH',
    isoNumeric: '070',
    name: 'Bosnia and Herzegovina',
    flag: '🇧🇦',
    region: 'Europe',
    coordinates: [18.4131, 43.8563],
    stampCode: 'SJJ • BIH • 31',
    artNote: 'Stari Most stone bridge in Mostar & Sarajevo’s East-meets-West architectural tapestry.',
    jewelryLuxuryNote: 'Baščaršija hand-hammered copper and Ottoman-style silver filigree.',
    xiquiVibe: 'Rich history, warm coffee rituals, and unforgettable stories.',
  },
  {
    code: 'SRB',
    isoNumeric: '688',
    name: 'Serbia',
    flag: '🇷🇸',
    region: 'Europe',
    coordinates: [20.4489, 44.7866],
    stampCode: 'BEG • SRB • 32',
    artNote: 'Museum of Contemporary Art Belgrade at the confluence of the Sava and Danube rivers.',
    jewelryLuxuryNote: 'Medieval Nemanjić gold signet artistry & Belgrade studio design.',
    xiquiVibe: 'High-energy Belgrade riverfront nights and vibrant creative scenes.',
  },
  {
    code: 'XKX',
    isoNumeric: '-99',
    name: 'Kosovo',
    flag: '🇽🇰',
    region: 'Europe',
    coordinates: [21.1655, 42.6629],
    stampCode: 'PRN • XKX • 33',
    artNote: 'Manifesta European Nomadic Biennial venues in Pristina & Prizren Ottoman heritage.',
    jewelryLuxuryNote: 'Prizren master silversmith filigree craft passed down for generations.',
    xiquiVibe: 'Proof that your Balkan passport game is 100% complete, Xiqui.',
  },
  {
    code: 'ALB',
    isoNumeric: '008',
    name: 'Albania',
    flag: '🇦🇱',
    region: 'Europe',
    coordinates: [19.8187, 41.3275],
    stampCode: 'TIA • ALB • 34',
    artNote: 'Berat’s UNESCO "Town of a Thousand Windows" & Tirana’s bold color-blocked architecture.',
    jewelryLuxuryNote: 'Krujë traditional silver filigree & Ionian Riviera coastal retreats.',
    xiquiVibe: 'Crystal-clear Riviera beaches and warm Mediterranean hospitality.',
  },
  {
    code: 'GRC',
    isoNumeric: '300',
    name: 'Greece',
    flag: '🇬🇷',
    region: 'Europe',
    coordinates: [23.7275, 37.9838],
    stampCode: 'ATH • GRC • 35',
    artNote: 'Acropolis Museum, Cycladic minimalist marble sculptures, & Benaki Museum.',
    jewelryLuxuryNote: 'Hellenistic 22k hammered gold cuffs, Lalaounis heritage, & Aegean motifs.',
    xiquiVibe: 'You draped in golden-hour Aegean light like a modern Greek muse.',
  },
  {
    code: 'MKD',
    isoNumeric: '807',
    name: 'North Macedonia',
    flag: '🇲🇰',
    region: 'Europe',
    coordinates: [21.4254, 41.9981],
    stampCode: 'SKP • MKD • 36',
    artNote: 'Byzantine lakeside churches and cliffside monasteries overlooking Lake Ohrid.',
    jewelryLuxuryNote: 'Authentic Ohrid Pearls crafted from endemic scaling secrets & Macedonian ruby.',
    xiquiVibe: 'Serene Lake Ohrid views and discovering rare local pearl traditions.',
  },
  {
    code: 'CYP',
    isoNumeric: '196',
    name: 'Cyprus',
    flag: '🇨🇾',
    region: 'Europe',
    coordinates: [33.3823, 35.1856],
    stampCode: 'LCA • CYP • 37',
    artNote: 'Ancient Greco-Roman mosaics of Paphos & sun-warmed Mediterranean stone villas.',
    jewelryLuxuryNote: 'Lefkara lace-inspired silver and Aphrodite’s island goldsmithing.',
    xiquiVibe: 'Endless sunshine on the island of Aphrodite.',
  },

  // --- ASIA, MIDDLE EAST, AFRICA & CARIBBEAN ---
  {
    code: 'TUR',
    isoNumeric: '792',
    name: 'Türkiye',
    flag: '🇹🇷',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [28.9784, 41.0082],
    stampCode: 'IST • TUR • 38',
    artNote: 'Hagia Sophia golden mosaics, Istanbul Modern on the Bosphorus, & Topkapı İznik tiles.',
    jewelryLuxuryNote: 'Grand Bazaar Kalpakçılarbaşı high-gold vaults & Ottoman rose-cut diamond settings.',
    xiquiVibe: 'You crossing two continents before breakfast and charming every jeweler on the Bosphorus.',
  },
  {
    code: 'VNM',
    isoNumeric: '704',
    name: 'Vietnam',
    flag: '🇻🇳',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [105.8342, 21.0278],
    stampCode: 'HAN • VNM • 39',
    artNote: 'Multi-layered Sơn Mài lacquer paintings, silk art, & lantern-lit Hội An architecture.',
    jewelryLuxuryNote: 'Imperial Huế goldsmithing, South Sea pearls, & jadeite carvings.',
    xiquiVibe: 'Emerald limestone karsts, bespoke silk tailoring, and unforgettable street vibrancy.',
  },
  {
    code: 'UZB',
    isoNumeric: '860',
    name: 'Uzbekistan',
    flag: '🇺🇿',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [66.9597, 39.6542],
    stampCode: 'SKD • UZB • 40',
    artNote: 'Registan Square in Samarkand—monumental turquoise, lapis lazuli, and gold-leaf majolica tilework.',
    jewelryLuxuryNote: 'Bukhara royal gold-thread Suzani embroidery & Silk Road turquoise silver tiaras.',
    xiquiVibe: 'You standing in front of Samarkand’s turquoise domes—an architectural flex few 25-year-olds can claim.',
  },
  {
    code: 'KAZ',
    isoNumeric: '398',
    name: 'Kazakhstan',
    flag: '🇰🇿',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [76.8897, 43.2389],
    stampCode: 'ALA • KAZ • 41',
    artNote: 'Kasteev State Museum of Arts in Almaty & futuristic Silk Road modernism in Astana.',
    jewelryLuxuryNote: 'The "Golden Man" Issyk royal gold torque heritage & nomadic silver cuffs.',
    xiquiVibe: 'From Tian Shan snow peaks to Central Asian cosmopolitan flair.',
  },
  {
    code: 'KOR',
    isoNumeric: '410',
    name: 'South Korea',
    flag: '🇰🇷',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [126.978, 37.5665],
    stampCode: 'ICN • KOR • 42',
    artNote: 'Leeum Samsung Museum of Art, Frieze Seoul galleries in Hannam-dong, & Joseon celadon.',
    jewelryLuxuryNote: 'Najeonchilgi mother-of-pearl inlay & Cheongdam-dong luxury flagship architecture.',
    xiquiVibe: 'Curating contemporary art in Hannam-dong and glowing after Seoul’s best cafés.',
  },
  {
    code: 'JPN',
    isoNumeric: '392',
    name: 'Japan',
    flag: '🇯🇵',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [139.6917, 35.6895],
    stampCode: 'HND • JPN • 43',
    artNote: '21_21 Design Sight, Kyoto Zen temple gardens, & Kintsugi gold-lacquer ceramic philosophy.',
    jewelryLuxuryNote: 'Mikimoto luminous Akoya cultured pearls in Ginza & Mokume-gane precious metal layering.',
    xiquiVibe: 'Precision aesthetics, Omotesando flagship architecture, and timeless Japanese grace.',
  },
  {
    code: 'CHN',
    isoNumeric: '156',
    name: 'China (Your Current Home in Shanghai!)',
    flag: '🇨🇳',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [121.4737, 31.2304],
    stampCode: 'PVG • CHN • 44',
    artNote: 'West Bund Museum Project & Rockbund Art Museum in Shanghai, French Concession villas, & Bund heritage.',
    jewelryLuxuryNote: 'Imperial jadeite cabochons, kingfisher-feather cloisonné, & Shanghai Bund high-jewelry salons.',
    xiquiVibe: 'Your current chapter in Shanghai, Xiqui—turning the Bund, West Bund galleries, and every Shanghai rooftop into your personal runway.',
  },
  {
    code: 'JOR',
    isoNumeric: '400',
    name: 'Jordan',
    flag: '🇯🇴',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [35.4444, 30.3285],
    stampCode: 'AMM • JOR • 45',
    artNote: 'Rose-red rock-carved facade of Petra’s Al-Khazneh & Madaba Byzantine mosaic maps.',
    jewelryLuxuryNote: 'Nabataean hammered gold & Bedouin carnelian-inlaid silver.',
    xiquiVibe: 'Starlit desert nights in Wadi Rum and rose-gold sandstone canyons in Petra.',
  },
  {
    code: 'ZAF',
    isoNumeric: '710',
    name: 'South Africa',
    flag: '🇿🇦',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [18.4241, -33.9249],
    stampCode: 'CPT • ZAF • 46',
    artNote: 'Zeitz MOCAA (Museum of Contemporary Art Africa) carved inside historic Cape Town grain silos.',
    jewelryLuxuryNote: 'Ethical Kimberley diamond heritage & Franschhoek winelands quiet luxury.',
    xiquiVibe: 'Table Mountain sunsets, contemporary African art at Zeitz MOCAA, and vineyard tastings.',
  },
  {
    code: 'EGY',
    isoNumeric: '818',
    name: 'Egypt',
    flag: '🇪🇬',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [31.2357, 30.0444],
    stampCode: 'CAI • EGY • 47',
    artNote: 'Grand Egyptian Museum, Valley of the Kings wall reliefs, & Karnak’s hypostyle columns.',
    jewelryLuxuryNote: 'Pharaonic 24k gold collars inlaid with lapis lazuli, turquoise, and carnelian.',
    xiquiVibe: 'You admiring the original 3,000-year-old gold jewelry icons along the Nile.',
  },
  {
    code: 'MAR',
    isoNumeric: '504',
    name: 'Morocco',
    flag: '🇲🇦',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [-7.9811, 31.6295],
    stampCode: 'RAK • MAR • 48',
    artNote: 'Jardin Majorelle cobalt-blue architecture, Musée Yves Saint Laurent Marrakech, & Zellige geometry.',
    jewelryLuxuryNote: 'Amazigh high-karat gold and amber fibulae & La Mamounia palace grandeur.',
    xiquiVibe: 'Sipping mint tea in hidden Marrakech riads and talking design at Musée YSL.',
  },
  {
    code: 'TUN',
    isoNumeric: '788',
    name: 'Tunisia',
    flag: '🇹🇳',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [10.3227, 36.8687],
    stampCode: 'TUN • TUN • 49',
    artNote: 'Bardo National Museum Roman mosaics & blue-and-white cliffside villas of Sidi Bou Said.',
    jewelryLuxuryNote: 'Carthaginian gold amulet design & Mediterranean coral filigree.',
    xiquiVibe: 'Blue doors in Sidi Bou Said and ancient Mediterranean history.',
  },
  {
    code: 'IDN',
    isoNumeric: '360',
    name: 'Indonesia',
    flag: '🇮🇩',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [115.1889, -8.4095],
    stampCode: 'DPS • IDN • 50',
    artNote: 'Ubud sacred temple stone carvings, Neka Art Museum, & UNESCO Batik textile mastery.',
    jewelryLuxuryNote: 'Celuk village 18k gold granulation—microscopic gold spheres soldered by hand in Bali.',
    xiquiVibe: 'Tropical jungle sanctuary villas, ocean cliffs, and Balinese gold granulation.',
  },
  {
    code: 'QAT',
    isoNumeric: '634',
    name: 'Qatar',
    flag: '🇶🇦',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [51.531, 25.2854],
    stampCode: 'DOH • QAT • 51',
    artNote: 'Jean Nouvel’s Desert Rose National Museum of Qatar & I.M. Pei’s Museum of Islamic Art.',
    jewelryLuxuryNote: 'Natural Gulf pearl heritage & Doha’s Place Vendôme Mall haute joaillerie salons.',
    xiquiVibe: 'Even the airport lounge in Doha feels like a contemporary art museum when you pass through.',
  },
  {
    code: 'DOM',
    isoNumeric: '214',
    name: 'Dominican Republic',
    flag: '🇩🇴',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [-69.9312, 18.4861],
    stampCode: 'PUJ • DOM • 52',
    artNote: 'Zona Colonial 16th-century coral-limestone architecture in Santo Domingo.',
    jewelryLuxuryNote: 'Rare oceanic-blue Larimar gemstone found only in Barahona & blue Caribbean amber.',
    xiquiVibe: 'Turquoise Caribbean waters and discovering rare blue Larimar stones.',
  },
  {
    code: 'MCO',
    isoNumeric: '492',
    name: 'Monaco (Côte d’Azur)',
    flag: '🇲🇨',
    region: 'Europe',
    coordinates: [7.4246, 43.7384],
    stampCode: 'MCM • MCO • 53',
    artNote: 'Villa Sauber Nouveau Musée National de Monaco & Belle Époque Place du Casino architecture.',
    jewelryLuxuryNote: 'Monte-Carlo high-jewelry private salons & Riviera diamond heritage.',
    xiquiVibe: 'Because your luxury passport wouldn’t be complete without a glamorous Riviera chapter.',
  },
  {
    code: 'HKG',
    isoNumeric: '344',
    name: 'Hong Kong SAR',
    flag: '🇭🇰',
    region: 'Asia, Middle East, Africa & Caribbean',
    coordinates: [114.1694, 22.3193],
    stampCode: 'HKG • HKG • 54',
    artNote: 'M+ Museum of Visual Culture in West Kowloon & Art Basel Hong Kong collectors’ circuit.',
    jewelryLuxuryNote: 'Sotheby’s & Christie’s Magnificent Jewels auctions & imperial jadeite salons.',
    xiquiVibe: 'Flag #54—where skyline views, fine art auctions, and high jewelry collide.',
  },
];

/**
 * ============================================================================
 * 4. 10-QUESTION PERSONAL REFLECTION QUIZ (ASKED BY GANESH TO XIQUI)
 * ============================================================================
 */
export interface ReflectionQuestion {
  id: number;
  countryKey?:
    | 'q1Country'
    | 'q2Country'
    | 'q3Country'
    | 'q4Country'
    | 'q6Country'
    | 'q8Country'
    | 'q9Country';
  noteKey:
    | 'q1Note'
    | 'q2Note'
    | 'q3Note'
    | 'q4Note'
    | 'q5Note'
    | 'q6Note'
    | 'q7Note'
    | 'q8Note'
    | 'q9Note'
    | 'q10Note';
  categoryLabel: string;
  question: string;
  notePlaceholder: string;
  requiresCountryPicker: boolean;
}

export const REFLECTION_QUESTIONS: ReflectionQuestion[] = [
  {
    id: 1,
    countryKey: 'q1Country',
    noteKey: 'q1Note',
    categoryLabel: '01 · THE PLOT TWIST DESTINATION',
    question:
      'Out of all 54 places you have conquered, Xiqui, which country surprised you the most—and why?',
    notePlaceholder: 'Tell me (Ganesh) what caught you off guard about this place...',
    requiresCountryPicker: true,
  },
  {
    id: 2,
    countryKey: 'q2Country',
    noteKey: 'q2Note',
    categoryLabel: '02 · PERMANENT DREAM RESIDENCY',
    question:
      'From Portugal to living in Shanghai now—if you could pack your designer bags and settle down in any of your 54 stamps, which one gets your permanent visa?',
    notePlaceholder: 'Why does this country win your heart for settling down?',
    requiresCountryPicker: true,
  },
  {
    id: 3,
    countryKey: 'q3Country',
    noteKey: 'q3Note',
    categoryLabel: '03 · YOUR CURATOR’S CHOICE',
    question:
      "Which destination had the best art gallery, museum, or architecture you've ever stepped into, Xiqui?",
    notePlaceholder: 'Your favorite exhibition, artwork, or architectural wonder...',
    requiresCountryPicker: true,
  },
  {
    id: 4,
    countryKey: 'q4Country',
    noteKey: 'q4Note',
    categoryLabel: '04 · HAUTE JOAILLERIE & CRAFT',
    question:
      'Where did you spot (or treat yourself to) the most unforgettable piece of local jewelry or luxury craft?',
    notePlaceholder: 'Tell me the story of the ring, necklace, gemstone, or craft...',
    requiresCountryPicker: true,
  },
  {
    id: 5,
    noteKey: 'q5Note',
    categoryLabel: '05 · HEART OF YOUR JOURNEY',
    question: 'Who—or what—did you fall in love with most in a country you visited?',
    notePlaceholder: 'A person, a feeling, a sunset, a ritual, or a version of yourself...',
    requiresCountryPicker: false,
  },
  {
    id: 6,
    countryKey: 'q6Country',
    noteKey: 'q6Note',
    categoryLabel: '06 · QUEEN OF NETWORKING',
    question:
      'Which country had the absolute best networking vibe—where you (Xiqui) met the coolest people effortlessly?',
    notePlaceholder: 'Share the story of who you met and how it happened...',
    requiresCountryPicker: true,
  },
  {
    id: 7,
    noteKey: 'q7Note',
    categoryLabel: '07 · TRAVEL PLOT TWIST',
    question:
      'What was your most chaotic or funny travel plot twist across all 54 destinations?',
    notePlaceholder: 'Missed connections, unexpected upgrades, or legendary detours...',
    requiresCountryPicker: false,
  },
  {
    id: 8,
    countryKey: 'q8Country',
    noteKey: 'q8Note',
    categoryLabel: '08 · QUIET LUXURY SANCTUARY',
    question:
      'Which country felt like pure quiet luxury to you—where time slowed down just right?',
    notePlaceholder: 'Optional note on what made it feel so serene for you...',
    requiresCountryPicker: true,
  },
  {
    id: 9,
    countryKey: 'q9Country',
    noteKey: 'q9Note',
    categoryLabel: '09 · YOUR 24-HOUR ENCORE',
    question:
      'If you could relive one single 24-hour travel day from your 54 flags, which country wins?',
    notePlaceholder: 'Describe that perfect 24-hour memory from morning to midnight...',
    requiresCountryPicker: true,
  },
  {
    id: 10,
    noteKey: 'q10Note',
    categoryLabel: '10 · YOUR 25TH BIRTHDAY MANIFESTO',
    question:
      'Turning 25 with 54 flags already stamped—what is your (Xiqui’s) golden rule for life and travel?',
    notePlaceholder: 'Your signature life & travel philosophy at 25...',
    requiresCountryPicker: false,
  },
];

/**
 * ============================================================================
 * 5. TAB 2: "WHERE NEXT?" & GANESH'S PLAYFUL INDIA-FIRST GATEKEEPER
 * ============================================================================
 */
export const INDIA_GATEKEEPER_MESSAGES: string[] = [
  '🛂 VIP Passport Control Alert from Ganesh: All international airspace is closed for you, Xiqui, until you stamp INDIA first!',
  "Nice try, Xiqui! Even your legendary Lisbon-to-Shanghai networking skills can't bypass your mandatory India trip with me (Ganesh).",
  'Error 404: Visa denied. Hint from Ganesh: Look toward India—royal palaces, Jaipur gemstones, and me waiting as your personal tour guide!',
  'Almost! That destination unlocks for you right after you stamp your official India VIP Visa with Ganesh.',
];

export const INDIA_VIP_CARD = {
  code: 'IND',
  isoNumeric: '356',
  name: 'India',
  flag: '🇮🇳',
  stampTitle: 'INDIA VIP VISA APPROVED — XIQUI (YOU)',
  stampNumber: 'IND-GANESH-XIQUI-55',
  headline: 'Destination #55: Your Royal India Privé Itinerary',
  subtitle: 'Curated Exclusively for You, Xiqui, by Your Personal Host & Best Friend, Ganesh',
  highlights: [
    {
      category: 'Haute Joaillerie & Gemstones',
      title: 'Jaipur Uncut Polki Diamonds & Meenakari Enamel',
      description:
        'Private vault access for you in the Pink City of Jaipur—home to royal Mughal Kundan gold setting, emerald cabochons, and delicate reverse-painted Meenakari enamel.',
    },
    {
      category: 'Royal Architecture & Palaces',
      title: 'Udaipur Lake Palaces, J&K & Rajput Heritage',
      description:
        'From the crown of Jammu & Kashmir and Ladakh down to floating marble palaces on Lake Pichola in Udaipur and inlaid mirror-work halls (Sheesh Mahal).',
    },
    {
      category: 'Contemporary Art & Culture',
      title: 'Kala Ghoda Mumbai & New Delhi Art District',
      description:
        'VIP previews at India’s leading contemporary art galleries, textile archives, and private dinners where you will inevitably charm the entire room.',
    },
    {
      category: 'Ganesh’s VIP Concierge Guarantee',
      title: 'Personal Tour Hosted by Me (Ganesh)',
      description:
        'Direct flight from Shanghai to India, zero tourist traps, 100% insider access, bespoke itinerary pacing, and me handling every detail for you from touchdown to champagne toast.',
    },
  ],
};

export interface UnexploredDestination {
  code: string;
  isoNumeric: string;
  name: string;
  flag: string;
  region: string;
  coordinates: [number, number]; // [lon, lat]
  isIndia?: boolean;
  luxuryTeaser: string;
}

export const UNEXPLORED_DESTINATIONS: UnexploredDestination[] = [
  {
    code: 'THA',
    isoNumeric: '764',
    name: 'Thailand',
    flag: '🇹🇭',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [100.5018, 13.7563],
    luxuryTeaser: 'Chanthaburi ruby & sapphire salons, Amanpuri Phuket pavilions & Chao Phraya riverfront galleries.',
  },
  {
    code: 'LKA',
    isoNumeric: '144',
    name: 'Sri Lanka',
    flag: '🇱🇰',
    region: 'South Asia · Indian Ocean',
    coordinates: [80.7718, 7.8731],
    luxuryTeaser: 'Galle Fort colonial mansions, rare Ceylon cornflower-blue sapphires & private Ceylon tea estate bungalows.',
  },
  {
    code: 'SGP',
    isoNumeric: '702',
    name: 'Singapore',
    flag: '🇸🇬',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [103.8198, 1.3521],
    luxuryTeaser: 'National Gallery Singapore, Peranakan rose-cut diamond brooches & tropical botanical modernism.',
  },
  {
    code: 'PHL',
    isoNumeric: '608',
    name: 'Philippines',
    flag: '🇵🇭',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [121.774, 12.8797],
    luxuryTeaser: 'Amanpulo private island in Palawan, El Nido turquoise lagoons & luminous golden South Sea pearls.',
  },
  {
    code: 'IND',
    isoNumeric: '356',
    name: 'India',
    flag: '🇮🇳',
    region: 'South Asia',
    coordinates: [78.9629, 22.5937],
    isIndia: true,
    luxuryTeaser: 'Jaipur royal gemstones, Kashmir & Udaipur palaces, vibrant art scenes & a private tour hosted by Ganesh.',
  },
  {
    code: 'MDV',
    isoNumeric: '462',
    name: 'Maldives',
    flag: '🇲🇻',
    region: 'Indian Ocean',
    coordinates: [73.5093, 4.1755],
    luxuryTeaser: 'Overwater private coral atoll sanctuaries, sunset dhoni cruises & underwater fine dining.',
  },
  {
    code: 'MYS',
    isoNumeric: '458',
    name: 'Malaysia',
    flag: '🇲🇾',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [101.9758, 4.2105],
    luxuryTeaser: 'Penang UNESCO Peranakan mansions, Langkawi Andaman rainforest villas & Kuala Lumpur sky salons.',
  },
  {
    code: 'KHM',
    isoNumeric: '116',
    name: 'Cambodia',
    flag: '🇰🇭',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [104.991, 12.5657],
    luxuryTeaser: 'Sunrise at Angkor Wat’s ancient stone reliefs, Amansara Siem Reap & Khmer royal goldsmithing.',
  },
  {
    code: 'LAO',
    isoNumeric: '418',
    name: 'Laos',
    flag: '🇱🇦',
    region: 'Southeast Asia (Close to Shanghai)',
    coordinates: [102.4955, 19.8563],
    luxuryTeaser: 'Luang Prabang golden mosaic temples, French-Indochinese river villas & royal gold-thread silk weaving.',
  },
  {
    code: 'BTN',
    isoNumeric: '064',
    name: 'Bhutan',
    flag: '🇧🇹',
    region: 'Himalayas (Close to China)',
    coordinates: [90.4336, 27.5142],
    luxuryTeaser: 'Tiger’s Nest cliffside monastery in Paro, Amankora Himalayan lodges & royal Himalayan turquoise craft.',
  },
  {
    code: 'NPL',
    isoNumeric: '524',
    name: 'Nepal',
    flag: '🇳🇵',
    region: 'Himalayas (Close to China)',
    coordinates: [84.124, 28.3949],
    luxuryTeaser: 'Patan Durbar Square Newari gilt-bronze art, Everest helicopter breakfasts & Himalayan cashmere.',
  },
  {
    code: 'ARE',
    isoNumeric: '784',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    region: 'Middle East',
    coordinates: [54.3773, 24.4539],
    luxuryTeaser: 'Louvre Abu Dhabi dome of light, Alserkal Avenue art warehouses & high-jewelry flagship salons.',
  },
  {
    code: 'AUS',
    isoNumeric: '036',
    name: 'Australia',
    flag: '🇦🇺',
    region: 'Oceania',
    coordinates: [151.2093, -33.8688],
    luxuryTeaser: 'Sydney Opera House sails, rare Lightning Ridge black opals & Argyle pink diamonds.',
  },
  {
    code: 'NZL',
    isoNumeric: '554',
    name: 'New Zealand',
    flag: '🇳🇿',
    region: 'Oceania',
    coordinates: [168.6626, -45.0312],
    luxuryTeaser: 'Queenstown alpine fjord helicopters, Waiheke Island art vineyards & Pounamu greenstone.',
  },
  {
    code: 'BRA',
    isoNumeric: '076',
    name: 'Brazil',
    flag: '🇧🇷',
    region: 'South America',
    coordinates: [-43.1729, -22.9068],
    luxuryTeaser: 'Inhotim open-air contemporary art botanical garden, Oscar Niemeyer architecture & Paraiba tourmalines.',
  },
  {
    code: 'PER',
    isoNumeric: '604',
    name: 'Peru',
    flag: '🇵🇪',
    region: 'South America',
    coordinates: [-71.9675, -13.532],
    luxuryTeaser: 'Belmond Hiram Bingham train to Machu Picchu, Incan 24k gold craft & Lima’s world-class gastronomy.',
  },
  {
    code: 'MEX',
    isoNumeric: '484',
    name: 'Mexico',
    flag: '🇲🇽',
    region: 'North America',
    coordinates: [-99.1332, 19.4326],
    luxuryTeaser: 'Museo Jumex & Luis Barragán architectural color studies in CDMX + Taxco sculptural silver.',
  },
  {
    code: 'ISL',
    isoNumeric: '352',
    name: 'Iceland',
    flag: '🇮🇸',
    region: 'Northern Europe',
    coordinates: [-21.9426, 64.1466],
    luxuryTeaser: 'Retreat at Blue Lagoon geothermal suites, Aurora Borealis skies & Harpa glass architecture.',
  },
];
