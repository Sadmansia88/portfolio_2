/* ==========================================================================
   CONTENT — edit this file to change anything on the site.

   • SITE        → your name, contact details, social links, hero media
   • CATEGORIES  → the 9 photography + 9 cinematography sections
   • PROJECTS    → every project (one object = one page + its gallery cards)
   • SERVICES / ABOUT → copy for those pages

   ADD A PROJECT: copy any object in PROJECTS, give it a unique `slug`, set its
   `category` to a CATEGORIES id, and point `cover` / `gallery` / `video` at your
   own files. That's it — the grids, case-study page, lightbox, related projects
   and home-page features all build themselves from this list.

   Project fields
     slug         unique, url-safe ("my-project")
     type         "photography" | "cinematography"
     category     id from CATEGORIES
     title, tagline, year, role, location, client (optional)
     overview     1-2 sentences, shown as the lead paragraph
     concept      the creative idea
     story        the story behind the project
     responsibilities  [ "..." ]
     production   { Label: "Value", ... }   (any labels you like)
     credits      [ { role, name } ]
     cover        image path        (default: assets/img/<slug>-cover.svg)
     gallery      [ "caption", ... ]  → uses assets/img/<slug>-1.svg, -2.svg …
                  or [ { src, w, h, caption } ] for your own files
                  (w/h = pixel size, prevents layout jump while loading)
     video        "" | "assets/video/x.mp4" | YouTube / Vimeo URL
     preview      optional short looping mp4 for hover previews
     featured     true → shown on the home page
   ========================================================================== */

(function () {
  const IMG = "assets/img/";

  const PHOTO_RATIOS = [[1500, 1000], [1000, 1250], [1000, 1500], [1890, 810], [1100, 1100], [1500, 1000]];
  const CINE_RATIOS = [[1890, 810], [1600, 900], [1600, 900], [1890, 810], [1600, 900]];

  const shots = (slug, type, list) =>
    list.map((item, i) => {
      if (typeof item === "object") return item;
      const R = (type === "cinematography" ? CINE_RATIOS : PHOTO_RATIOS)[i] || [1500, 1000];
      return { src: `${IMG}${slug}-${i + 1}.svg`, w: R[0], h: R[1], caption: item };
    });

  const P = (p) => ({
    cover: `${IMG}${p.slug}-cover.svg`,
    coverW: p.type === "cinematography" ? 1600 : 1500,
    coverH: p.type === "cinematography" ? 900 : 1000,
    video: "",
    preview: "",
    featured: false,
    credits: [],
    ...p,
    gallery: shots(p.slug, p.type, p.gallery || []),
  });

  /* ------------------------------------------------------------------ SITE */
  window.SITE = {
    name: "Ayaan Rahman",
    brand: "AR",
    role: "Photographer & Cinematographer",
    tagline: "Turning visual moments into timeless stories.",
    location: "Dhaka, Bangladesh",
    email: "hello@ayaanrahman.com",
    phone: "+880 1700-000000",
    url: "https://www.ayaanrahman.com",
    // Hero: a still is always used as the poster. Add an mp4 for a looping film.
    heroImage: IMG + "hero.svg",
    heroVideo: "", // e.g. "assets/video/showreel-loop.mp4"
    ogImage: IMG + "og-image.svg",
    // Contact form: paste a Formspree / Web3Forms / Getform endpoint to receive
    // submissions by email. Left empty, the form opens the visitor's mail app.
    formEndpoint: "",
    social: {
      Instagram: "https://instagram.com/",
      Facebook: "https://facebook.com/",
      YouTube: "https://youtube.com/",
      Vimeo: "https://vimeo.com/",
    },
    stats: [
      { value: 9, suffix: "+", label: "Years behind the lens" },
      { value: 240, suffix: "+", label: "Stories photographed & filmed" },
      { value: 14, suffix: "", label: "Districts & 6 countries" },
    ],
  };

  /* ------------------------------------------------------------ CATEGORIES */
  window.CATEGORIES = [
    // ---- Photography
    {
      id: "portrait", type: "photography", title: "Portrait Photography",
      short: "Faces, postures and the second after a smile fades.",
      description: "Portraits built on trust and patience. I work with window light, a quiet room and very little direction, so the person in front of the lens stops performing and starts being present.",
    },
    {
      id: "street", type: "photography", title: "Street Photography",
      short: "The city in motion, caught between two decisions.",
      description: "Unstaged life in Dhaka and beyond. I follow light and weather more than subjects, waiting for the frame where gesture, geometry and atmosphere meet by accident.",
    },
    {
      id: "wedding", type: "photography", title: "Wedding Photography",
      short: "Two days remembered the way they felt, not the way they were staged.",
      description: "Documentary-led wedding coverage with an editorial finish. Quiet observation for the ceremonies, a few directed portraits for the family wall, and the in-between moments that people forget they lived.",
    },
    {
      id: "event", type: "photography", title: "Event Photography",
      short: "Galas, launches and concerts photographed as theatre.",
      description: "Event work that goes beyond documentation. Lighting, crowd energy and architecture become part of the picture, delivered fast enough to be useful and considered enough to last.",
    },
    {
      id: "fashion", type: "photography", title: "Fashion & Editorial Photography",
      short: "Colour, silhouette and attitude, built around one idea.",
      description: "Campaigns and editorials with a strong visual premise: a single colour, a single light, a single gesture. Styling, set and retouching are directed together so the final image feels inevitable.",
    },
    {
      id: "travel", type: "photography", title: "Travel & Landscape Photography",
      short: "Places photographed at the hour they are most themselves.",
      description: "Long journeys, early alarms and patient waiting. Landscapes and travel stories shot at dawn and dusk, with an eye for scale, weather and the people who live inside the view.",
    },
    {
      id: "conceptual", type: "photography", title: "Conceptual Photography",
      short: "Ideas first. The camera comes second.",
      description: "Constructed images and personal series that treat light as a subject. Each project begins as a sketch or a sentence and is built on location or in the studio until it feels like a memory.",
    },
    {
      id: "lifestyle", type: "photography", title: "Lifestyle Photography",
      short: "Everyday rituals, photographed without hurry.",
      description: "Warm, natural imagery for brands and families: slow mornings, shared tables, rooms in good light. Shot on location with real people and as little intervention as possible.",
    },
    {
      id: "product", type: "photography", title: "Product Photography",
      short: "Objects given presence, texture and a point of view.",
      description: "Product imagery that sells the feeling before the specification. Controlled studio lighting, considered surfaces and a cinematic sense of drama for fragrance, jewellery and design objects.",
    },
    // ---- Cinematography
    {
      id: "music", type: "cinematography", title: "Musical Cinema / Music Videos",
      short: "Picture and sound moving as one body.",
      description: "Music videos shot to the rhythm of the track: lighting built from the song's dynamics, camera movement choreographed with the performance, and a look that stays with the listener.",
    },
    {
      id: "short", type: "cinematography", title: "Short Films",
      short: "Small stories with a large emotional range.",
      description: "Short-form fiction shot with a feature mindset. Close collaboration with directors on look, blocking and lens choices so every compact frame carries story.",
    },
    {
      id: "narrative", type: "cinematography", title: "Narrative Films",
      short: "Long-form storytelling, one scene at a time.",
      description: "Feature and series work as Director of Photography: translating script into a consistent visual language, from the first tone reference to the final grade.",
    },
    {
      id: "model", type: "cinematography", title: "Model Cinematography",
      short: "Motion portraits for faces and bodies.",
      description: "Slow, sculpted moving portraits for models and agencies. Skin, hair and fabric are lit and moved with the same care as a still, only here the light keeps changing.",
    },
    {
      id: "fashionfilm", type: "cinematography", title: "Fashion Films",
      short: "Collections told as short, wearable stories.",
      description: "Fashion films that make clothing feel alive: texture, movement and mood leading the narrative, with a camera that behaves like a dancer rather than an observer.",
    },
    {
      id: "brand", type: "cinematography", title: "Brand Commercials",
      short: "Commercials with the patience of cinema.",
      description: "Brand films and commercials that earn attention through craft. Product, people and place are photographed with cinematic restraint and delivered in every format a campaign needs.",
    },
    {
      id: "documentary", type: "cinematography", title: "Documentary Films",
      short: "Real people, real places, photographed with respect.",
      description: "Observational documentary cinematography: long periods of listening, small crews and natural light, so the footage feels lived-in rather than directed.",
    },
    {
      id: "eventfilm", type: "cinematography", title: "Event Films",
      short: "The atmosphere of a night, edited into a few unforgettable minutes.",
      description: "Highlight films for weddings, festivals and galas. Multi-camera coverage with a narrative edit that preserves the pace, sound and emotion of the day.",
    },
    {
      id: "experimental", type: "cinematography", title: "Experimental & Visual Films",
      short: "Moving images with no obligation to explain themselves.",
      description: "Personal and gallery-oriented work. Optical experiments, practical effects and abstract light studies that let me test ideas that later find their way into commercial projects.",
    },
  ].map((c) => ({ cover: `${IMG}cat-${c.id}.svg`, ...c }));

  /* -------------------------------------------------------------- PROJECTS */
  window.PROJECTS = [
    /* ===================================================== PHOTOGRAPHY === */
    P({
      slug: "quiet-hours", type: "photography", category: "portrait", featured: true,
      title: "Quiet Hours", tagline: "Twelve strangers, one window, no instructions.",
      year: 2026, role: "Photographer & Retoucher", location: "Dhaka, Bangladesh",
      overview: "A portrait series of twelve people photographed in the same north-facing room, using nothing but a single window and a white wall. Each sitting lasted until the sitter stopped performing.",
      concept: "Window light changes minute by minute, so every frame becomes a negotiation between the sitter's mood and the hour. I removed every modifier and prop to keep attention on posture, breath and the second after a smile fades.",
      story: "The idea started with a candid frame of my sister reading near a window, which outlasted every polished portrait from that week. For Quiet Hours I invited teachers, a boat-builder, a night-shift nurse and others to sit for twenty minutes in silence. Conversation began only once the camera was down — and the best frames usually came right after.",
      responsibilities: ["Concept and casting", "Lighting and direction", "Photography on medium format", "Colour grading and retouching", "Print production for the exhibition"],
      production: { Camera: "Fujifilm GFX100 II", Lens: "110mm f/2", Lighting: "Window light + white bounce", Sittings: "12 × 20 minutes", Location: "Studio, Dhaka", Delivery: "Exhibition prints & book" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Print Production", name: "Studio Kalo" }, { role: "Exhibition Design", name: "Nusrat Jahan" }],
      gallery: ["Nasreen, schoolteacher — 4:10 pm", "Hands resting after the third take", "Rafiq, boat-builder", "Window edge, late afternoon", "Silence between two questions", "Contact sheet favourite"],
    }),
    P({
      slug: "threads-of-rupganj", type: "photography", category: "portrait",
      title: "Threads of Rupganj", tagline: "Jamdani weavers at their looms, at first light.",
      year: 2024, role: "Photographer", location: "Rupganj, Narayanganj",
      overview: "Environmental portraits of Jamdani weavers photographed at their own looms during the hour before the workshop wakes up.",
      concept: "Instead of removing people from their surroundings, the series lets the loom frame the portrait: warp threads, bamboo beams and lamplight form a second composition inside every image.",
      story: "A weaver named Hasina told me the loom is the only instrument she plays every day. We began at 5 am so the room would still be quiet, and I used one lamp and the first window light. The finished prints were given back to every family.",
      responsibilities: ["Fieldwork and community liaison", "Photography", "Colour grading", "Printing and gifting portraits"],
      production: { Camera: "Leica SL3", Lens: "50mm APO-Summicron", Lighting: "Practical lamp + dawn window", Sessions: "9 mornings", Location: "Rupganj workshops", Delivery: "Magazine feature" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Field Producer", name: "Tania Sultana" }],
      gallery: ["Hasina at her loom, 5:40 am", "Bamboo beam and lamplight", "Three generations, one workshop", "The loom at rest", "Shuttle and thumb", "Last light on the warp"],
    }),
    P({
      slug: "monsoon-hours", type: "photography", category: "street", featured: true,
      title: "Monsoon Hours", tagline: "Seven weeks of rain, one city refusing to stop moving.",
      year: 2025, role: "Photographer", location: "Dhaka, Bangladesh",
      overview: "A street series made across a single monsoon: rickshaw hoods, flooded crossings and neon reflections at dusk, when the city looks most like a film.",
      concept: "Rain flattens the hierarchy of the street. Everyone shelters, everyone improvises. I wanted to photograph the choreography of that improvisation: umbrellas as punctuation, reflections as a second street.",
      story: "I walked the same eight kilometres every evening for seven weeks, learning where water gathered and where the light would break through. Many frames were taken from knee-deep water. The camera survived; two pairs of shoes did not.",
      responsibilities: ["Concept and fieldwork", "Photography", "Edit and sequencing", "Self-published newspaper edition"],
      production: { Camera: "Ricoh GR IIIx + Leica Q3", Lens: "40mm / 28mm", Lighting: "Available: neon, shopfront, sodium", Duration: "7 weeks", Location: "Old Dhaka to Gulshan", Delivery: "Newspaper & exhibition" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Editor", name: "Mahin Chowdhury" }],
      gallery: ["Umbrella and rickshaw hood, Farmgate", "Wet asphalt, sodium light", "Crossing at Shahbag", "City skyline in the rain", "Shopfront glow", "The last bus of the evening"],
    }),
    P({
      slug: "golden-vows", type: "photography", category: "wedding", featured: true,
      title: "Golden Vows", tagline: "A two-day wedding among the tea gardens of Sreemangal.",
      year: 2025, role: "Lead Wedding Photographer", location: "Sreemangal, Sylhet",
      overview: "Coverage of Rima and Arif's wedding across two days in a tea estate, from the quiet morning preparations to the vows in the last hour of daylight.",
      concept: "The couple asked for photographs that felt like memory, not like a magazine. We chose a low, warm palette, long lenses and backlight, keeping the guests and the landscape in every frame.",
      story: "Rain delayed the ceremony by an hour. We waited under the tea-factory roof and, when the clouds broke, the entire garden turned gold for roughly eleven minutes. The vows happened in that window and are the heart of this gallery.",
      responsibilities: ["Pre-wedding planning and scouting", "Two-day coverage with one assistant", "Portrait direction", "Colour grading and album design"],
      production: { Camera: "Sony A7 IV, A7C II", Lens: "35mm, 85mm, 135mm", Lighting: "Natural light, one LED panel", Coverage: "2 days, 2 photographers", Location: "Sreemangal tea estate", Delivery: "400 images + fine-art album" },
      credits: [{ role: "Lead Photographer", name: "Ayaan Rahman" }, { role: "Second Photographer", name: "Shams Hossain" }, { role: "Planner", name: "Evermore Weddings" }],
      gallery: ["First look, tea-factory porch", "Vows in the last light", "Bride and her mother", "The garden path at golden hour", "Groom's pause before the walk", "Dancing under the lanterns"],
    }),
    P({
      slug: "holud-light", type: "photography", category: "wedding",
      title: "Holud Light", tagline: "A rooftop holud, photographed on available light only.",
      year: 2024, role: "Photographer", location: "Dhanmondi, Dhaka",
      overview: "A rooftop holud ceremony celebrated with marigolds, music and a great deal of turmeric, photographed without flash.",
      concept: "Marigold and sunset are the same colour, so the aim was to make the ceremony glow from within: shoot into the sun, embrace flare and let the turmeric catch the light.",
      story: "The family's only brief was that nobody should look posed. I stayed on the edge of the rooftop, shooting through hanging flowers and across the dance floor, and let the cousins' water fight decide the final frames.",
      responsibilities: ["Event photography", "Post-production", "Same-day highlight selects"],
      production: { Camera: "Fujifilm X-T5", Lens: "23mm f/1.4, 56mm f/1.2", Lighting: "Sunset + string lights", Coverage: "5 hours", Location: "Rooftop, Dhanmondi", Delivery: "Online gallery within 48 hours" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }],
      gallery: ["Turmeric in the air", "Marigold curtain at 5:50 pm", "Cousins on the stairs", "The whole rooftop, sunset", "Mother's blessing", "Last dance, string lights"],
    }),
    P({
      slug: "aurora-night", type: "photography", category: "event",
      title: "Aurora Night", tagline: "A charity arts gala, photographed as theatre.",
      year: 2025, role: "Event Photographer", location: "Dhaka, Bangladesh",
      overview: "Annual charity gala for an arts foundation: a stage show, a dinner for three hundred and an auction that raised double its target.",
      concept: "Instead of photographing the event, I photographed the room as a stage set. Haze, beams and silhouettes became the language, with portraits of donors and performers captured in short, planned breaks.",
      story: "Working with the lighting designer weeks before, we mapped the cues so I could anticipate peaks. The finale, when every beam converged on a single violinist, is the opening frame of both this gallery and the highlight film.",
      responsibilities: ["Pre-event lighting walk-through", "Coverage and portrait breaks", "Same-night image delivery", "Final retouched gallery"],
      production: { Camera: "Sony A1", Lens: "24-70mm f/2.8, 70-200mm f/2.8", Lighting: "Venue lighting + one off-camera flash", Coverage: "7 hours", Location: "Dhaka", Delivery: "30 selects same night, 250 final" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Lighting Designer", name: "Kabir Anwar" }, { role: "Client", name: "Aranya Arts Foundation" }],
      gallery: ["Finale — every beam on one violin", "Crowd silhouettes, second act", "Backstage, five minutes before", "Auctioneer in the spotlight", "Haze and applause", "After the final bow"],
    }),
    P({
      slug: "burgundy-season", type: "photography", category: "fashion", featured: true,
      title: "Burgundy Season", tagline: "An autumn collection told in a single colour.",
      year: 2026, role: "Photographer & Creative Director", location: "Studio, Dhaka",
      overview: "A fashion editorial for an autumn-winter collection, built around one colour: a deep burgundy that flows from backdrop to fabric to light.",
      concept: "Restricting the palette made every other decision louder: silhouette, shadow, gesture. We used one hard light and a large coloured sun-disc to give each frame a graphic, poster-like authority.",
      story: "The designer's sketchbook was filled with wine, rust and bruised plum. Over two days we built a set of painted flats and tested nine shades of burgundy under tungsten. The final choice was the least obvious one — and the one the garments finally agreed with.",
      responsibilities: ["Creative direction", "Set and light design", "Photography", "Retouching and colour management"],
      production: { Camera: "Hasselblad X2D", Lens: "90mm f/2.5", Lighting: "Hard Fresnel key + bounce", Models: "4", Location: "Studio, Dhaka", Delivery: "Lookbook, campaign, OOH" },
      credits: [{ role: "Creative Director / Photographer", name: "Ayaan Rahman" }, { role: "Stylist", name: "Mehnaz Rahim" }, { role: "Make-up", name: "Studio Ahana" }, { role: "Models", name: "Zarin, Imran, Leena, Tahmid" }],
      gallery: ["Look 01 — the disc", "Hard shadow, soft fabric", "Look 04 — profile", "Wide: the whole set", "Detail: sleeve and hand", "Look 07 — turning"],
    }),
    P({
      slug: "where-the-hills-exhale", type: "photography", category: "travel", featured: true,
      title: "Where the Hills Exhale", tagline: "Sajek at the hour the clouds go home.",
      year: 2025, role: "Photographer", location: "Sajek Valley, Rangamati",
      overview: "A short travel series of the hills at Sajek, photographed in the hour before sunrise when the clouds sit in the valleys and slowly lift.",
      concept: "I wanted the images to feel like breathing: layers of ridge disappearing into mist, a figure small enough to give scale but not enough to become the subject.",
      story: "We climbed in the dark for four consecutive mornings. Three were grey. On the fourth, the mist rose in a single sheet and the entire valley turned the colour of the inside of a shell. I made forty frames in twelve minutes.",
      responsibilities: ["Expedition planning", "Photography", "Post-production and print selection"],
      production: { Camera: "Nikon Z8", Lens: "24-120mm f/4, 100-400mm", Lighting: "Natural", Duration: "5 days", Location: "Sajek Valley", Delivery: "Travel feature & prints" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Local Guide", name: "Thoi Mong" }],
      gallery: ["First light over the valley", "A lone walker on the ridge", "Layers of mist", "Wide: the sheet of cloud", "Moon over the last ridge", "Descent at midday"],
    }),
    P({
      slug: "the-green-silence", type: "photography", category: "travel",
      title: "The Green Silence", tagline: "Four days on the water in the Sundarbans.",
      year: 2024, role: "Photographer", location: "Sundarbans, Khulna",
      overview: "A quiet record of four days travelling by boat through the Sundarbans, where light arrives filtered through mangrove and silence has its own weight.",
      concept: "Green is hard to photograph honestly. I leaned into low contrast, long exposures and the grain of overcast mornings to keep the humidity and stillness of the place.",
      story: "Our guide asked us to stop talking whenever the engine was cut. Within a minute the forest began to speak: water dripping, birds resettling, something unseen moving close to the bank. Those pauses became the structure of the series.",
      responsibilities: ["Travel photography", "Field notes", "Editing and sequencing"],
      production: { Camera: "Sony A7R V", Lens: "35mm, 90mm macro", Lighting: "Natural, overcast", Duration: "4 days", Location: "Sundarbans", Delivery: "Photo essay" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Boat Guide", name: "Kamal Mondal" }],
      gallery: ["Dawn on the Pasur river", "Mangrove roots at low tide", "Boat engine cut, forest listening", "Wide: the river bend", "Light through the canopy", "Night mooring"],
    }),
    P({
      slug: "the-weight-of-light", type: "photography", category: "conceptual",
      title: "The Weight of Light", tagline: "A personal series about memory, doorways and the hour after grief.",
      year: 2025, role: "Photographer & Artist", location: "Dhaka & Munshiganj",
      overview: "Constructed photographs about the strange physicality of light: a door that opens onto nothing, an eclipse above a field, rings hovering over still water.",
      concept: "Light is usually invisible; here it is treated as an object that can be carried, stored and lost. Each image is built from one practical set piece and finished with minimal compositing.",
      story: "The series began after my grandfather's house was sold. I kept thinking about the particular light in its hallway. Over eight months I built small, real versions of that memory in fields and rivers, photographing them at the one hour each could exist.",
      responsibilities: ["Concept and sketches", "Set building", "Photography", "Printing and installation"],
      production: { Camera: "Canon EOS R5", Lens: "35mm, 85mm", Lighting: "LED tubes, practicals, dusk", Duration: "8 months", Location: "Various", Delivery: "Gallery installation" },
      credits: [{ role: "Artist", name: "Ayaan Rahman" }, { role: "Fabrication", name: "Workshop Anik" }],
      gallery: ["A doorway in a field", "Eclipse with long shadow", "Rings above still water", "Wide: the hall of light", "Study for a memory", "Night field, one lamp"],
    }),
    P({
      slug: "slow-mornings", type: "photography", category: "lifestyle",
      title: "Slow Mornings", tagline: "A homeware studio's spring catalogue, shot in real rooms.",
      year: 2025, role: "Photographer", location: "Gulshan, Dhaka", client: "Mati Home",
      overview: "A lifestyle campaign for a homeware studio, photographed across five real apartments between 7 and 10 am.",
      concept: "Catalogues often feel staged. We chose rooms people actually live in, used only window light and styled each scene with one object in use: a cup, a book, a folded blanket.",
      story: "The brand wanted a mood called 'unhurried'. We found it by arriving early and doing nothing for the first twenty minutes — letting residents move through their morning while the light settled into the rooms.",
      responsibilities: ["Location scouting", "Art direction with stylist", "Photography", "Retouching and web-ready delivery"],
      production: { Camera: "Fujifilm GFX50S II", Lens: "63mm, 110mm", Lighting: "Window light, one reflector", Sets: "5 homes", Location: "Dhaka", Delivery: "Catalogue, web, social" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Stylist", name: "Mehnaz Rahim" }, { role: "Client", name: "Mati Home" }],
      gallery: ["Window light on a plastered wall", "Steam and the first cup", "Plant, shadow, sill", "Wide: the reading corner", "Linen in morning sun", "Quiet table for two"],
    }),
    P({
      slug: "oud-and-ember", type: "photography", category: "product",
      title: "Oud & Ember", tagline: "A fragrance bottle given the weight of a film poster.",
      year: 2025, role: "Photographer & Retoucher", location: "Studio, Dhaka", client: "Nashr Perfumery",
      overview: "Product photography for a new oud fragrance: a spotlighted bottle on a stone pedestal with drifting embers of light.",
      concept: "Oud is slow, dark and smoky. We built a single shaft of light to behave like incense smoke, and used tiny gold particles to suggest the ember without showing fire.",
      story: "The first set looked beautiful and wrong — too clean. We scorched the pedestal, added hand-made reflectors from gold leaf and re-shot the next morning. The imperfections finally gave the bottle a past.",
      responsibilities: ["Concept", "Set design", "Studio lighting", "Photography", "Retouching and campaign adaptation"],
      production: { Camera: "Phase One XF IQ4", Lens: "120mm macro", Lighting: "Snooted strobe, flags, gold card", Setups: "6 hero, 14 detail", Location: "Studio, Dhaka", Delivery: "Packaging, OOH, e-commerce" },
      credits: [{ role: "Photographer", name: "Ayaan Rahman" }, { role: "Retouching", name: "Studio Kalo" }, { role: "Client", name: "Nashr Perfumery" }],
      gallery: ["Hero: bottle and shaft of light", "Cap detail, gold leaf reflection", "Pedestal and ember particles", "Wide: the full set", "Label, macro", "Box and bottle, still life"],
    }),

    /* ================================================== CINEMATOGRAPHY === */
    P({
      slug: "neon-requiem", type: "cinematography", category: "music", featured: true,
      title: "Neon Requiem", tagline: "A music video shot in one night, lit by the song.",
      year: 2026, role: "Director of Photography", location: "Dhaka, Bangladesh", client: "Nilgiri (band)",
      overview: "The music video for the lead single from Nilgiri's second album, filmed on a single stage across one night with a lighting design built directly from the song's structure.",
      concept: "Every chorus raises the light: from a single practical to a wall of haze and colour. The camera starts static and gradually learns to dance, mirroring the singer's journey from grief to release.",
      story: "We had a single night and four hundred fans who had been told only to bring their phones' torches. When the final chorus began and four hundred small lights came on behind the singer, no one on the crew said a word. That moment is the final shot.",
      responsibilities: ["Cinematography and lighting design", "Camera movement choreography", "Lens and look development", "On-set colour pipeline & grade supervision"],
      production: { Camera: "ARRI Alexa 35", Lenses: "Cooke S7/i, Atlas Orion anamorphic", Lighting: "LED fixtures, haze, practical torches", Format: "4.6K, 2.39:1", Runtime: "4:12", Location: "Warehouse stage, Dhaka" },
      credits: [{ role: "Director", name: "Farhan Ali" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Gaffer", name: "Rubel Hossain" }, { role: "Editor", name: "Sabrina Noor" }, { role: "Colourist", name: "Tamim Rashid" }],
      gallery: ["Verse one: a single practical", "Pre-chorus build", "Chorus: haze and colour", "Wide: four hundred torches", "Final shot: the singer, alone"],
    }),
    P({
      slug: "riverbound", type: "cinematography", category: "music",
      title: "Riverbound", tagline: "A folk ballad filmed on a drifting boat.",
      year: 2024, role: "Director of Photography", location: "Padma River, Munshiganj", client: "Shahana Karim",
      overview: "A single-boat music video for a folk singer, filmed over two dawns and one dusk on the Padma River.",
      concept: "The boat is the stage, the river is the lighting rig. We used long lenses from a following boat to keep the singer's isolation, and shot only in natural light.",
      story: "The singer had never performed on water and was nervous until the boatman started humming the chorus. We kept the take that followed. His humming is still faintly audible under the final mix.",
      responsibilities: ["Cinematography", "Water-safety planning", "Natural-light scheduling", "Colour reference"],
      production: { Camera: "Sony FX6", Lenses: "Sigma Cine 85mm, 135mm", Lighting: "Natural only", Format: "4K, 16:9", Runtime: "3:48", Location: "Padma River" },
      credits: [{ role: "Director", name: "Shahana Karim" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Boatman", name: "Abdul Haque" }],
      gallery: ["Dawn, boat drifting", "Singer at the prow", "Fisherman's net, golden hour", "Wide: two boats at dusk", "Final chorus, last light"],
    }),
    P({
      slug: "the-last-ferry", type: "cinematography", category: "short", featured: true,
      title: "The Last Ferry", tagline: "One crossing, fourteen minutes, two strangers.",
      year: 2025, role: "Director of Photography", location: "Shimulia Ghat, Munshiganj",
      overview: "A fourteen-minute short about a woman and a stranger waiting for the last ferry of the night, and the conversation that neither of them planned to have.",
      concept: "The visual rule was simple: the camera never leaves the ferry's deck, and the light is only ever what the ferry itself provides. Everything beyond the railing is darkness, which makes the world feel both vast and very close.",
      story: "We shot on a real ferry that kept running its schedule, so each take was limited to a single crossing. The ferrymen adopted the production and began placing lamps for us without being asked. Several of their instincts are in the final film.",
      responsibilities: ["Cinematography and lighting", "Shot design with director", "Camera operation (handheld on a moving vessel)", "Grade and look finalisation"],
      production: { Camera: "RED Komodo", Lenses: "Vintage Zeiss Super Speeds", Lighting: "Ferry lamps + battery LED", Format: "6K, 2.39:1", Runtime: "14:02", Location: "Shimulia Ghat" },
      credits: [{ role: "Director", name: "Lamia Haque" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Cast", name: "Sadia Islam, Mir Khalid" }, { role: "Sound", name: "Pial Hossain" }],
      gallery: ["Waiting on the ghat", "Lamp on the deck", "Two strangers, one railing", "Wide: the ferry in the dark", "Crossing, final minute"],
    }),
    P({
      slug: "seven-minutes-of-rain", type: "cinematography", category: "short",
      title: "Seven Minutes of Rain", tagline: "A kitchen, a storm and a conversation avoided for ten years.",
      year: 2024, role: "Director of Photography", location: "Studio set, Dhaka",
      overview: "A seven-minute chamber short in a single room, where a storm outside forces two estranged siblings to finally talk.",
      concept: "We built the room around its window: cool storm light on one side, a warm practical on the other. The characters slowly move from one colour to the other over seven minutes.",
      story: "The window rain was generated by a hose on a boom, operated by the best boy for six hours. His timing matched the actors' breathing so closely that the rhythm of the final cut was built around it.",
      responsibilities: ["Cinematography", "Practical lighting design", "Rain-rig planning", "Grade"],
      production: { Camera: "Blackmagic Pocket 6K Pro", Lenses: "Rokinon Cine DS", Lighting: "Tungsten practicals + LED storm light", Format: "6K, 1.85:1", Runtime: "7:10", Location: "Studio set" },
      credits: [{ role: "Director", name: "Nabila Rahman" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Production Designer", name: "Omar Faruque" }],
      gallery: ["Storm at the window", "The warm lamp", "Two siblings, one table", "Wide: kitchen in two colours", "Rain stops"],
    }),
    P({
      slug: "paper-moon-hotel", type: "cinematography", category: "narrative",
      title: "Paper Moon Hotel", tagline: "A ninety-two-minute feature set in a hotel that is closing forever.",
      year: 2025, role: "Director of Photography", location: "Sylhet & Dhaka",
      overview: "A feature film following the last week of an old riverside hotel, its staff and its final guests, shot over thirty-one days.",
      concept: "The visual language ages with the hotel: warm, symmetrical and stable at the beginning, increasingly handheld and shadow-filled as the doors begin to close.",
      story: "The hotel was real and genuinely being demolished. We shot every scene in the order the rooms were emptied, so the sets became thinner as the story did. The final shot, in an empty ballroom, is a single unbroken take of ninety seconds.",
      responsibilities: ["Lead cinematography", "Look development and lens testing", "Camera and lighting team management", "Dailies and grade supervision"],
      production: { Camera: "ARRI Alexa Mini LF", Lenses: "Panavision Primo 70", Lighting: "Tungsten, practicals, bounce", Format: "4.5K, 2:1", Runtime: "1:32:00", Location: "Sylhet hotel; Dhaka studio" },
      credits: [{ role: "Director", name: "Sohel Mahmud" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Production Designer", name: "Sheuly Das" }, { role: "Composer", name: "Anik Sarker" }],
      gallery: ["Lobby, opening shot", "Night clerk and the radio", "Room 12, last guest", "Wide: the empty ballroom", "Final take, 90 seconds"],
    }),
    P({
      slug: "skin-of-light", type: "cinematography", category: "model",
      title: "Skin of Light", tagline: "A moving portrait for a model's debut reel.",
      year: 2025, role: "Cinematographer & Lighting Designer", location: "Studio, Dhaka",
      overview: "A ninety-second moving portrait for a model's debut, built from one lamp and one slowly turning head.",
      concept: "A single slit of light travels across the face over the length of the film, revealing and withholding. The edit follows the light, not the face.",
      story: "We shot at 120 fps and spent the day on a motorised slider that moved just four centimetres per minute. The model's stillness was extraordinary. Her only direction was: breathe like nobody's watching.",
      responsibilities: ["Cinematography", "Lighting design", "Slow-motion and slider rigging", "Colour"],
      production: { Camera: "Sony FX3", Lenses: "Sigma 85mm Cine, Laowa probe", Lighting: "Single LED fresnel with barn doors", Format: "4K 120 fps, 2.39:1", Runtime: "1:32", Location: "Studio" },
      credits: [{ role: "Director", name: "Ayaan Rahman" }, { role: "Model", name: "Zarin Tasnim" }, { role: "Make-up", name: "Studio Ahana" }],
      gallery: ["Profile, first light", "Eye, slit of light", "Half-lit, turning", "Wide: the profile held", "Light leaves the face"],
    }),
    P({
      slug: "burnt-sienna", type: "cinematography", category: "fashionfilm", featured: true,
      title: "Burnt Sienna", tagline: "A fashion film where fabric does the acting.",
      year: 2025, role: "Director of Photography", location: "Studio & rooftop, Dhaka", client: "Rangmahal",
      overview: "A two-minute fashion film for an autumn collection, where flowing silk and a single dancer share the frame.",
      concept: "Fabric should be photographed as moving light. We used fans, wires and rehearsed choreography to give each garment its own speed, and graded everything toward a warm, earthy burnt sienna.",
      story: "The collection was made from naturally dyed silks; the dye house gave us scraps that became the ribbons in the final shot. The dancer rehearsed with the fabric for two days before the camera arrived.",
      responsibilities: ["Cinematography", "Movement design with choreographer", "Lens selection", "Grade"],
      production: { Camera: "ARRI Alexa Mini", Lenses: "Zeiss Supreme Prime", Lighting: "Tungsten key + sunset", Format: "3.4K, 2.39:1", Runtime: "2:04", Location: "Studio & rooftop" },
      credits: [{ role: "Director", name: "Mehnaz Rahim" }, { role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Choreographer", name: "Tisha Dey" }, { role: "Client", name: "Rangmahal" }],
      gallery: ["Silk in motion", "Dancer, rooftop, sunset", "Ribbons, slow motion", "Wide: the sienna sky", "Final pose"],
    }),
    P({
      slug: "aurum", type: "cinematography", category: "brand",
      title: "Aurum", tagline: "A jewellery commercial photographed like a jewel heist.",
      year: 2026, role: "Director of Photography", location: "Studio, Dhaka", client: "Aurum Jewellers",
      overview: "A forty-five-second brand commercial for a heritage jewellery house, shot entirely on a macro lens in a controlled studio.",
      concept: "Gold should look like it has a pulse. We lit each ring with a moving light that mimics a heartbeat and used a probe lens to travel across the surface like a cat burglar.",
      story: "Close-up work this small needs a different kind of patience. Each shot took nearly two hours to light, and a puff of breath could ruin it. Our gaffer worked in a surgical mask for three days.",
      responsibilities: ["Cinematography", "Macro and probe lens work", "Light design", "Master grade for broadcast and social"],
      production: { Camera: "RED V-Raptor", Lenses: "Laowa 24mm Probe, 100mm Macro", Lighting: "Mini LED, flags, gold cards", Format: "8K, 16:9 and 9:16", Runtime: "0:45", Location: "Studio" },
      credits: [{ role: "Director", name: "Ayaan Rahman" }, { role: "Gaffer", name: "Rubel Hossain" }, { role: "Client", name: "Aurum Jewellers" }],
      gallery: ["The first ring, one beam", "Diamond catching light", "Probe lens: travelling across the band", "Wide: the pedestal", "End card"],
    }),
    P({
      slug: "salt-men-of-kutubdia", type: "cinematography", category: "documentary", featured: true,
      title: "Salt Men of Kutubdia", tagline: "Four months with the families who harvest the island's salt.",
      year: 2024, role: "Cinematographer", location: "Kutubdia Island, Cox's Bazar",
      overview: "A twenty-six-minute documentary about the salt farmers of Kutubdia Island, their dependence on the tide and a changing coastline.",
      concept: "The visual approach was patient and observational: long lenses, natural light and almost no movement. The salt flats act as a mirror, so the sky becomes as important as the ground.",
      story: "We lived on the island for four months, sleeping on the farmers' porches. Cyclone warnings halved the schedule twice. The film's final image — the family re-building a flooded pan by lantern — was captured in a single hand-held shot we had not planned.",
      responsibilities: ["Cinematography", "Sound recording support", "Field logistics", "Colour"],
      production: { Camera: "Sony FX6 + FS7", Lenses: "Canon 18-80 Cine Zoom, 70-200mm", Lighting: "Natural only", Format: "4K, 16:9", Runtime: "26:00", Location: "Kutubdia Island" },
      credits: [{ role: "Director", name: "Naila Chowdhury" }, { role: "Cinematographer", name: "Ayaan Rahman" }, { role: "Editor", name: "Sabrina Noor" }, { role: "Sound", name: "Pial Hossain" }],
      gallery: ["Salt pans at dawn", "A farmer reading the tide", "Child on the flats", "Wide: the mirror of the sky", "Lantern, last frame"],
    }),
    P({
      slug: "aurora-night-film", type: "cinematography", category: "eventfilm",
      title: "Aurora Night — Highlight Film", tagline: "Three hundred guests, four cameras, four minutes.",
      year: 2025, role: "Director of Photography", location: "Dhaka, Bangladesh", client: "Aranya Arts Foundation",
      overview: "A four-minute highlight film for the Aurora Night charity gala, shot on four cameras and edited around the night's biggest emotional moments.",
      concept: "Instead of a chronological recap, the film follows one thread: the violinist's preparation. Everything else — dinner, auction, applause — is told through her point of view.",
      story: "I shot the film in tandem with the photography project of the same night. Two crews, one lighting plan. We agreed that the violinist's first note would be the first sound of the film, and her last bow the last.",
      responsibilities: ["Multi-camera direction", "Cinematography", "Edit supervision", "Grade"],
      production: { Camera: "Sony FX6 ×3, A7S III", Lenses: "Sigma Art Cine primes", Lighting: "Venue + LED accents", Format: "4K, 16:9", Runtime: "4:10", Location: "Dhaka" },
      credits: [{ role: "Director of Photography", name: "Ayaan Rahman" }, { role: "Editor", name: "Sabrina Noor" }, { role: "Client", name: "Aranya Arts Foundation" }],
      gallery: ["Violinist, backstage", "The room fills", "Auction, wide", "Beams converge", "Last bow"],
    }),
    P({
      slug: "interference", type: "cinematography", category: "experimental",
      title: "Interference", tagline: "A study in rings, moiré and slow light.",
      year: 2024, role: "Director & Cinematographer", location: "Studio, Dhaka",
      overview: "An abstract three-minute film made from layered concentric patterns, practical light and long exposure, with no digital effects.",
      concept: "Two sets of rings drift against one another until they briefly align. The film is an experiment in how little it takes to create the feeling of depth and consequence.",
      story: "This began as a lens test. We shot a spinning acrylic disc through a second one, and the interference that appeared on the monitor was more beautiful than anything we had planned. The film grew from that single accident.",
      responsibilities: ["Concept", "Direction", "Cinematography", "Edit and sound design"],
      production: { Camera: "Sony A7S III", Lenses: "Helios 44-2, Laowa 100mm Macro", Lighting: "LED point sources", Format: "4K, 1:1 and 16:9", Runtime: "3:10", Location: "Studio" },
      credits: [{ role: "Director / Cinematographer", name: "Ayaan Rahman" }, { role: "Sound Design", name: "Anik Sarker" }],
      gallery: ["Two rings, drifting", "Alignment", "Moiré at maximum", "Wide: the disc in the dark", "Dissolve"],
    }),
  ];

  /* -------------------------------------------------------------- SERVICES */
  window.SERVICES = [
    { id: "portrait", title: "Portrait Photography", short: "Considered portraits for people, families and teams — in studio or on location.", includes: ["Pre-shoot call & moodboard", "Studio or location session", "Retouched selects within 7 days"] },
    { id: "event", title: "Event Photography", short: "Galas, launches, concerts and conferences photographed with atmosphere and speed.", includes: ["Venue and lighting walk-through", "Same-night highlight selects", "Full gallery within 5 days"] },
    { id: "wedding", title: "Wedding Photography", short: "Documentary coverage with an editorial finish, for intimate gatherings and multi-day weddings.", includes: ["Planning call & timeline", "One or two photographers", "Fine-art album option"] },
    { id: "cinematography", title: "Cinematography", short: "Director of Photography for commercials, narrative and branded content.", includes: ["Look development & tests", "Camera, lenses and crew", "On-set colour pipeline"] },
    { id: "music-video", title: "Music Video Production", short: "From treatment to final grade — music videos built around the shape of the song.", includes: ["Treatment & shot list", "Lighting design", "Edit & grade"] },
    { id: "short-film", title: "Short Film Production", short: "Short films shot with a feature mindset, from development to festival-ready delivery.", includes: ["Script & visual development", "Full cinematography package", "Festival deliverables"] },
    { id: "commercial", title: "Commercial Video Production", short: "Brand films, product spots and social campaigns with cinematic restraint.", includes: ["Concept & storyboards", "Production & post", "Delivery in every format"] },
    { id: "creative-direction", title: "Creative Direction", short: "Visual strategy for campaigns, collections and identities — before the camera is ever turned on.", includes: ["Visual identity & moodboards", "Art direction & casting", "Campaign supervision"] },
  ];

  /* ----------------------------------------------------------------- ABOUT */
  window.ABOUT = {
    portrait: IMG + "about-portrait.svg",
    studio: IMG + "about-studio.svg",
    set: IMG + "about-set.svg",
    intro: [
      "I'm Ayaan, a photographer and cinematographer based in Dhaka. For nine years I've been telling stories with light: in studios, on ferries, in tea gardens and in rooms where the power cuts out halfway through a scene.",
      "I came to film through still photography, and I still think in frames. That makes my moving pictures patient and my photographs a little cinematic. Both begin from the same question: what does this place feel like at this exact hour?",
    ],
    journey: [
      { year: "2016", title: "First camera", text: "A borrowed DSLR and a notebook of light observations. I shot every day for a year without showing anyone." },
      { year: "2018", title: "Documentary beginnings", text: "Assistant cinematographer on a river-life documentary. Learned patience, field logistics and how to carry too much equipment." },
      { year: "2020", title: "Going independent", text: "First weddings, first brand shoots and first music video. Built a small studio in a rented room above a tea shop." },
      { year: "2023", title: "Feature cinematography", text: "Director of Photography on a feature for the first time. Discovered that thirty-one days is a long time to hold a visual idea." },
      { year: "2026", title: "Today", text: "Splitting my year between commissioned work, collaborative films and personal series that sometimes become exhibitions." },
    ],
    photographyExperience: "Nine years across portrait, wedding, editorial, travel and product work. Published in regional magazines, exhibited in Dhaka and Kolkata, and commissioned by brands, families and arts organisations. My photography is quiet, tactile and colour-conscious.",
    cinematographyExperience: "Director of Photography on music videos, short films, commercials, documentaries and one feature. Comfortable from single-operator documentary rigs to full gaffer-and-grip crews, with a deep interest in practical lighting and anamorphic lenses.",
    philosophy: "Light is the only language I fully trust. Everything else — camera, lens, location — is a way of getting out of its way.",
    approach: [
      { title: "Listen", text: "I start by understanding what the work is for: who will see it, where, and what they should feel." },
      { title: "Design", text: "Moodboards, light studies and tests. Decisions about colour, lens and movement are made early and made together." },
      { title: "Shoot", text: "A small, calm set. Enough preparation to be free, enough freedom to be surprised." },
      { title: "Finish", text: "Colour, retouching and delivery are part of the craft — I stay involved until the last frame is exported." },
    ],
    equipment: [
      { group: "Cameras", items: ["ARRI Alexa Mini / 35 (rental)", "RED Komodo & V-Raptor", "Sony FX6, FX3, A7S III", "Fujifilm GFX100 II", "Leica SL3 & Q3"] },
      { group: "Lenses", items: ["Cooke S7/i & Panavision Primo", "Atlas Orion anamorphics", "Zeiss Super Speeds (vintage)", "Fujifilm GF 63mm, 110mm", "Leica APO-Summicron 50mm"] },
      { group: "Lighting & Grip", items: ["ARRI SkyPanel & Fresnels", "Aputure LED fixtures", "Tungsten kit with flags", "Motorised slider & gimbal", "Haze machines"] },
      { group: "Software", items: ["DaVinci Resolve (colour)", "Capture One & Lightroom", "Adobe Photoshop", "Premiere Pro", "Baselight (via partner)"] },
    ],
    achievements: [
      { year: "2026", title: "Neon Requiem — Best Cinematography, Dhaka Music Video Awards (nominee)" },
      { year: "2025", title: "The Last Ferry — Official Selection, Southasian Short Film Festival" },
      { year: "2025", title: "Monsoon Hours — Exhibited, Dhaka Art Week" },
      { year: "2024", title: "Salt Men of Kutubdia — Jury Mention, Documentary Showcase Kolkata" },
      { year: "2023", title: "Photographer of the Year (Editorial), Bengal Photo Awards" },
      { year: "2022", title: "Featured in Aperture Asia's Emerging Photographers list" },
    ],
    collaborations: ["Nilgiri (band)", "Aranya Arts Foundation", "Nashr Perfumery", "Aurum Jewellers", "Mati Home", "Rangmahal", "Evermore Weddings", "Studio Kalo"],
  };

  window.PROJECT_TYPES = ["Portrait session", "Wedding", "Event coverage", "Cinematography / DoP", "Music video", "Short film", "Commercial / brand film", "Creative direction", "Something else"];
  window.BUDGETS = ["Prefer to discuss", "Under $1,000", "$1,000 – $3,000", "$3,000 – $8,000", "$8,000 – $20,000", "$20,000+"];
})();
