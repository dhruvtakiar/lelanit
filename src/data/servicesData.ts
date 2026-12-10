export type ServiceSlug =
  | 'event-management'
  | 'brand-activations'
  | 'marketing-promotions'
  | 'graphic-design'
  | 'video-production'
  | 'web-development'

export interface ServiceOffering {
  title: string
  summary: string
  highlights: string[]
}

export interface ServiceProcessStep {
  step: string
  title: string
  detail: string
}

export interface ServiceVideoConfig {
  /**
   * Replace `null` with the official 15–16s video path once supplied
   * (e.g. '/videos/event-management.mp4' placed inside `public/videos/`).
   */
  src: string | null
  poster: string | null
  aspectRatio: '16/9' | '16/10'
  durationLabel: string
  placeholderTitle: string
  placeholderSceneHint: string
  placeholderSlotPath: string
}

export interface ServiceDefinition {
  slug: ServiceSlug
  route: `/services/${ServiceSlug}`
  indexLabel: string
  title: string
  shortLabel: string
  accent: 'violet' | 'blue'
  tagline: string
  intro: string
  whatWeDoTitle: string
  whatWeDo: string
  howWeExecuteTitle: string
  howWeExecute: string
  capabilities: string[]
  offeringsHeading: string
  offerings: ServiceOffering[]
  processHeading: string
  processSteps: ServiceProcessStep[]
  scopeHeading: string
  scopeNote: string
  deliverables: string[]
  video: ServiceVideoConfig
}

export const SERVICES_DATA: ServiceDefinition[] = [
  {
    slug: 'event-management',
    route: '/services/event-management',
    indexLabel: '01',
    title: 'Event Management & Concert Production',
    shortLabel: 'Live Events & Concerts',
    accent: 'violet',
    tagline: 'From stage architecture to live show calling—built for unforgettable rooms.',
    intro:
      'LELANIT plans, produces, and manages live events and concert experiences end to end, uniting creative direction with tight on-ground production discipline.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We handle event conceptualisation, stage and lighting design, sound and rigging coordination, artist and vendor scheduling, and full show-day execution.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'Every event starts with spatial flow and audience energy. From technical riders to cue-by-cue run sheets, our team coordinates every moving part so the live moment lands cleanly.',
    capabilities: [
      'Event Conceptualisation',
      'Concert Production',
      'Stage & Lighting Design',
      'Audio & Technical Direction',
      'On-Ground Execution',
      'Artist & Cue Coordination',
    ],
    offeringsHeading: 'Production Capabilities',
    offerings: [
      {
        title: 'Event Conceptualisation & Show Flow',
        summary:
          'Shaping the creative theme, spatial layout, and minute-by-minute run sheet so the entire audience journey feels intentional.',
        highlights: ['Creative show direction', 'Venue layout & crowd flow', 'Cue-to-cue scheduling'],
      },
      {
        title: 'Stage, Lighting & Audio Production',
        summary:
          'Coordinating truss, dynamic lighting plots, concert-grade sound systems, microphones, and stage visual cues.',
        highlights: ['Stage & lighting rigs', 'FOH & monitor audio coordination', 'Visual cue integration'],
      },
      {
        title: 'Live Execution & Crew Management',
        summary:
          'Managing technical rehearsals, load-in timelines, backstage operations, and real-time show calling on event day.',
        highlights: ['Load-in & soundcheck control', 'Vendor & crew supervision', 'Live show calling'],
      },
    ],
    processHeading: 'From Concept to Showtime',
    processSteps: [
      {
        step: '01',
        title: 'Concept & Technical Brief',
        detail: 'Define the venue format, audience scale, stage aesthetic, and technical production needs.',
      },
      {
        step: '02',
        title: 'Stage & Lighting Architecture',
        detail: 'Build lighting plots, sound specs, staging plans, and realistic production schedules.',
      },
      {
        step: '03',
        title: 'Rehearsal & Soundcheck',
        detail: 'Coordinate load-in, line checks, lighting cues, and artist walkthroughs ahead of doors.',
      },
      {
        step: '04',
        title: 'Live Show Execution',
        detail: 'Call cues cleanly across lighting, audio, and stage teams from opening moment to strike.',
      },
    ],
    scopeHeading: 'Built for Live Impact',
    scopeNote:
      'Whether producing a ticketed music concert, cultural showcase, or flagship corporate gathering, every cue is rehearsed and grounded in reliable technical planning.',
    deliverables: [
      'Full show concept & production deck',
      'Stage, lighting & sound coordination',
      'Technical riders & crew call sheets',
      'On-site stage management & show calling',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:15',
      placeholderTitle: 'Concert & Stage Production Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — live concert stage lighting, microphones, and crowd atmosphere.',
      placeholderSlotPath: '/videos/event-management.mp4',
    },
  },
  {
    slug: 'brand-activations',
    route: '/services/brand-activations',
    indexLabel: '02',
    title: 'Experiential Marketing & Brand Activations',
    shortLabel: 'Brand Activations',
    accent: 'blue',
    tagline: 'Physical brand worlds people step into, touch, and remember.',
    intro:
      'LELANIT designs and produces immersive on-ground brand activations and interactive installations that turn passive spectators into active participants.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We craft experiential pop-ups, interactive installations, sensory zones, and high-footfall brand environments tailored to real spaces and real audiences.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'We blend spatial design, tactile materials, and audience interaction mechanics—testing footfall paths and shareable moments before fabrication begins.',
    capabilities: [
      'Experiential Concepts',
      'Interactive Installations',
      'On-Ground Activations',
      'Pop-Up Architecture',
      'Brand Environments',
      'Audience Engagement',
    ],
    offeringsHeading: 'Activation Formats',
    offerings: [
      {
        title: 'Immersive Brand Spaces',
        summary:
          'Custom-built pop-up structures, scenic zones, and ambient lighting tailored to express a brand’s physical personality.',
        highlights: ['Pop-up spatial design', 'Custom scenic fabrication', 'Lighting & sensory staging'],
      },
      {
        title: 'Interactive Installations',
        summary:
          'Tactile, responsive, or digital-physical touchpoints designed to spark curiosity and organic audience participation.',
        highlights: ['Interactive touchpoints', 'Photo & social moment zones', 'Guided visitor journeys'],
      },
      {
        title: 'On-Ground Campaign Rollout',
        summary:
          'Seamless deployment across malls, festivals, campuses, and launch venues with trained brand ambassadors and site leads.',
        highlights: ['Site & permit coordination', 'Brand promoter briefing', 'Multi-day site operations'],
      },
    ],
    processHeading: 'Shaping the Experience',
    processSteps: [
      {
        step: '01',
        title: 'Audience & Space Mapping',
        detail: 'Study the venue footprint, footfall patterns, and the core emotion the brand wants visitors to leave with.',
      },
      {
        step: '02',
        title: '3D Spatial Prototyping',
        detail: 'Design the physical layout, interactive mechanics, and visual branding across every touchpoint.',
      },
      {
        step: '03',
        title: 'Fabrication & Testing',
        detail: 'Produce custom build elements, lighting integration, and interactive hardware with pre-deployment checks.',
      },
      {
        step: '04',
        title: 'Live Deployment & Engagement',
        detail: 'Launch on site with smooth crowd flow, active brand facilitation, and real-time upkeep.',
      },
    ],
    scopeHeading: 'Designed for Real-World Connection',
    scopeNote:
      'Every activation is engineered to feel effortless for visitors to enter, intuitive to interact with, and visually cohesive from every camera angle.',
    deliverables: [
      'Experiential concept & 3D spatial renders',
      'Custom installation & scenic production',
      'Interactive engagement mechanics',
      'On-ground deployment & staffing supervision',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:16',
      placeholderTitle: 'Experiential Space & Installation Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — interactive brand installations, pop-up architecture, and audience engagement.',
      placeholderSlotPath: '/videos/brand-activations.mp4',
    },
  },
  {
    slug: 'marketing-promotions',
    route: '/services/marketing-promotions',
    indexLabel: '03',
    title: 'Marketing & Promotions',
    shortLabel: 'Campaigns & Promotions',
    accent: 'violet',
    tagline: 'Sharp creative campaigns built to cut through noise and drive attention.',
    intro:
      'LELANIT develops cohesive marketing campaigns and promotional strategies that give launches, events, and brands clear momentum across physical and digital channels.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We shape campaign messaging, promotional rollouts, launch teasers, multi-channel creative kits, and audience-facing communication.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'Rather than disconnected posts or flyers, we align visual storytelling, timing, and promotional touchpoints around one unmistakable campaign angle.',
    capabilities: [
      'Campaign Strategy',
      'Promotional Rollouts',
      'Brand Communication',
      'Launch Teasers & Kits',
      'Audience Positioning',
      'Cross-Channel Execution',
    ],
    offeringsHeading: 'How We Build Momentum',
    offerings: [
      {
        title: 'Campaign Direction & Messaging',
        summary:
          'Defining the central hook, tone of voice, and promotional narrative tailored to the audiences you want to move.',
        highlights: ['Launch positioning', 'Core campaign messaging', 'Audience targeting angles'],
      },
      {
        title: 'Promotional Rollout Architecture',
        summary:
          'Sequencing pre-launch teasers, reveal moments, and sustained promotional waves across digital and real-world touchpoints.',
        highlights: ['Phased launch calendars', 'Event & release hype cycles', 'Channel-aligned rollouts'],
      },
      {
        title: 'Campaign Creative Production',
        summary:
          'Producing cohesive promotional visuals, motion snippets, and collateral that keep every placement instantly recognisable.',
        highlights: ['Campaign key visuals', 'Promotional ad & social suites', 'Print & outdoor adaptations'],
      },
    ],
    processHeading: 'Campaign Cadence',
    processSteps: [
      {
        step: '01',
        title: 'Objective & Audience Audit',
        detail: 'Clarify what needs to be promoted, who needs to see it, and what action matters most.',
      },
      {
        step: '02',
        title: 'Creative Hook & Strategy',
        detail: 'Craft a sharp campaign concept and channel plan designed for instant visual and verbal recall.',
      },
      {
        step: '03',
        title: 'Asset & Placement Rollout',
        detail: 'Build coordinated promotional assets and deploy them in structured teaser, launch, and follow-up waves.',
      },
    ],
    scopeHeading: 'Cohesive Across Every Touchpoint',
    scopeNote:
      'Every promotional asset works as part of one unified campaign system—keeping brand communication focused, intentional, and visually consistent.',
    deliverables: [
      'Campaign strategy & promotional roadmap',
      'Brand communication & key messaging guide',
      'Multi-format promotional creative suite',
      'Launch wave coordination & rollout support',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:15',
      placeholderTitle: 'Campaign & Promotional Creative Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — campaign visual systems, launch teasers, and promotional creative rollouts.',
      placeholderSlotPath: '/videos/marketing-promotions.mp4',
    },
  },
  {
    slug: 'graphic-design',
    route: '/services/graphic-design',
    indexLabel: '04',
    title: 'Graphic Designing',
    shortLabel: 'Brand & Visual Design',
    accent: 'blue',
    tagline: 'Distinctive visual identities, typography, and design systems with craft.',
    intro:
      'LELANIT shapes visual identities, editorial layouts, and high-craft graphic compositions that express a brand’s character across screens and physical print.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We create brand identities, logotypes, typographic systems, event posters, packaging, social design kits, and print-ready artwork.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'Every visual starts with proportion, hierarchy, and restraint—combining custom composition with clean production files built for real-world print and digital scale.',
    capabilities: [
      'Brand Identity Systems',
      'Typography & Layout',
      'Digital & Print Artwork',
      'Promotional Graphics',
      'Event & Show Posters',
      'Visual Guidelines',
    ],
    offeringsHeading: 'Design Disciplines',
    offerings: [
      {
        title: 'Brand Identity & Visual Language',
        summary:
          'Logos, wordmarks, colour architecture, and typographic rules that give new and evolving brands an unmistakable presence.',
        highlights: ['Logo & mark systems', 'Typography & colour palettes', 'Brand identity guidelines'],
      },
      {
        title: 'Campaign & Event Key Visuals',
        summary:
          'Expressive poster systems, stage backdrop graphics, and promotional visuals designed to command immediate attention.',
        highlights: ['Concert & event posters', 'Stage & LED screen artwork', 'Social launch templates'],
      },
      {
        title: 'Print, Packaging & Brand Collateral',
        summary:
          'Tactile print pieces, merch graphics, passes, brochures, and packaging prepared with exact colour and press specifications.',
        highlights: ['Print-ready mechanicals', 'Event passes & merch design', 'Editorial & deck design'],
      },
    ],
    processHeading: 'Design Workflow',
    processSteps: [
      {
        step: '01',
        title: 'Visual Discovery',
        detail: 'Understand the brand’s voice, references, audience expectations, and where the visuals will live.',
      },
      {
        step: '02',
        title: 'Concept Directions',
        detail: 'Explore distinct typographic, layout, and visual motifs before refining the strongest direction.',
      },
      {
        step: '03',
        title: 'System & Composition',
        detail: 'Develop cohesive compositions across primary marks, supporting graphics, and responsive formats.',
      },
      {
        step: '04',
        title: 'Production Handoff',
        detail: 'Deliver cleanly structured vector, digital, and print-ready master files ready for immediate use.',
      },
    ],
    scopeHeading: 'Crafted Down to the Pixel & Millimetre',
    scopeNote:
      'Good graphic design balances clarity with memorability—giving every surface from social feeds to large-format print a sharp, intentional aesthetic.',
    deliverables: [
      'Primary brand or campaign identity suite',
      'Custom typography & layout templates',
      'High-resolution digital & print-ready files',
      'Reusable visual asset library',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:15',
      placeholderTitle: 'Visual Design & Typography Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — graphic compositions, typographic systems, and creative design workflows.',
      placeholderSlotPath: '/videos/graphic-design.mp4',
    },
  },
  {
    slug: 'video-production',
    route: '/services/video-production',
    indexLabel: '05',
    title: 'Video Editing & Creative Production',
    shortLabel: 'Video & Post-Production',
    accent: 'violet',
    tagline: 'Cinematic storytelling, sharp pacing, and tactile post-production.',
    intro:
      'LELANIT produces and edits compelling visual stories—from on-location shoots and event aftermovies to tightly paced promotional reels and brand films.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We handle creative video direction, camera production, rhythmic editing, colour grading, sound design, and motion graphics integration.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'Whether capturing live energy on set or shaping raw footage in the edit suite, every frame and audio cut is timed to hold attention and reinforce the story.',
    capabilities: [
      'Creative Video Production',
      'Rhythmic Video Editing',
      'Promotional Reels & Films',
      'Event Aftermovies',
      'Colour Grading',
      'Sound & Motion Polish',
    ],
    offeringsHeading: 'Production & Post Capabilities',
    offerings: [
      {
        title: 'Creative Shoot & Direction',
        summary:
          'Shot planning, camera direction, and lighting composition tailored for brand films, launches, and live event coverage.',
        highlights: ['Storyboarding & shot lists', 'Cinema camera production', 'Live event & backstage capture'],
      },
      {
        title: 'Editorial & Story Pacing',
        summary:
          'Sculpting narrative flow, dynamic cuts, and visual rhythm across short-form reels, promos, and long-form brand edits.',
        highlights: ['Promotional brand films', 'High-energy event recaps', 'Social & vertical cutdowns'],
      },
      {
        title: 'Colour, Sound & Motion Finish',
        summary:
          'Refined colour grading, layered sound design, and clean typographic motion overlays that give every video theatrical polish.',
        highlights: ['Custom colour grading', 'Audio mixing & SFX design', 'Title & motion graphics'],
      },
    ],
    processHeading: 'From Footage to Final Cut',
    processSteps: [
      {
        step: '01',
        title: 'Story & Visual Treatment',
        detail: 'Establish the narrative arc, pacing mood, visual references, and delivery formats.',
      },
      {
        step: '02',
        title: 'Production Capture',
        detail: 'Shoot intentional sequences on set or on location with crisp framing, motion, and audio.',
      },
      {
        step: '03',
        title: 'Assembly & Rhythm Edit',
        detail: 'Shape the core cut around music, voice, and visual momentum so every second earns its place.',
      },
      {
        step: '04',
        title: 'Grade, Mix & Master Exports',
        detail: 'Finish with balanced colour, clean audio mastering, and optimised exports across widescreen and vertical.',
      },
    ],
    scopeHeading: 'Motion With Purpose',
    scopeNote:
      'Every edit is built to feel deliberate rather than rushed—combining visual polish with authentic pacing that serves your brand or event.',
    deliverables: [
      'Master widescreen & vertical video cuts',
      'Colour-graded & sound-mixed final masters',
      'Custom motion titles & intro/outro treatments',
      'Platform-optimised teaser cutdowns',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:16',
      placeholderTitle: 'Cinema Production & Editing Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — cinema cameras, post-production timelines, grading, and visual storytelling.',
      placeholderSlotPath: '/videos/video-production.mp4',
    },
  },
  {
    slug: 'web-development',
    route: '/services/web-development',
    indexLabel: '06',
    title: 'Website Design & Development',
    shortLabel: 'Web Design & Build',
    accent: 'blue',
    tagline: 'Modern, responsive, interactive websites engineered to feel unmistakable.',
    intro:
      'LELANIT designs and develops custom digital experiences—combining sharp UI/UX architecture, subtle 3D motion, and clean frontend engineering.',
    whatWeDoTitle: 'What We Do',
    whatWeDo:
      'We craft brand websites, interactive launch pages, UI/UX design systems, responsive frontend builds, and performance-tuned web applications.',
    howWeExecuteTitle: 'How We Execute',
    howWeExecute:
      'Design and engineering happen together—ensuring typography, interaction timing, accessibility, and mobile responsiveness feel cohesive from the first click.',
    capabilities: [
      'Website UI/UX Design',
      'Interactive Experiences',
      'Responsive Frontend Build',
      'Motion & 3D Integration',
      'Design Systems',
      'Performance & SEO Craft',
    ],
    offeringsHeading: 'Digital Craft & Engineering',
    offerings: [
      {
        title: 'UI/UX Architecture & Visual Design',
        summary:
          'Structuring user journeys, wireframes, and expressive interface layouts that balance aesthetic character with clarity.',
        highlights: ['Information architecture', 'Custom UI design systems', 'Interactive prototyping'],
      },
      {
        title: 'Modern Frontend Development',
        summary:
          'Clean, component-driven web implementation built for crisp typography, fluid responsiveness, and reliable cross-device behaviour.',
        highlights: ['Responsive mobile-first build', 'Accessible semantic markup', 'Clean scalable codebase'],
      },
      {
        title: 'Interactive Motion & 3D Depth',
        summary:
          'Tasteful scroll choreography, micro-interactions, and lightweight WebGL depth that elevate storytelling without slowing devices down.',
        highlights: ['GSAP & scroll transitions', 'Lightweight Three.js moments', 'Reduced-motion & CWV care'],
      },
    ],
    processHeading: 'Design to Deployment',
    processSteps: [
      {
        step: '01',
        title: 'Discovery & Site Architecture',
        detail: 'Map goals, page hierarchy, user flows, and core conversion touchpoints.',
      },
      {
        step: '02',
        title: 'Interface & Interaction Design',
        detail: 'Design clean layouts, responsive breakpoints, visual tokens, and intentional motion behaviour.',
      },
      {
        step: '03',
        title: 'Engineering & Integration',
        detail: 'Build modular frontend components, connect forms/backends securely, and tune rendering speed.',
      },
      {
        step: '04',
        title: 'QA & Launch',
        detail: 'Verify desktop and mobile polish, keyboard accessibility, and smooth production deployment.',
      },
    ],
    scopeHeading: 'Digital Presence That Works as Hard as It Looks',
    scopeNote:
      'From focused brand showcases to interactive service platforms, every build prioritises speed, visual refinement, and real usability.',
    deliverables: [
      'Custom responsive website & UI system',
      'Interactive motion & micro-interaction polish',
      'Validated forms & backend integration readiness',
      'Cross-browser & mobile QA verification',
    ],
    video: {
      src: null,
      poster: null,
      aspectRatio: '16/9',
      durationLabel: '0:15',
      placeholderTitle: 'Interactive Web & UI Showcase Reel',
      placeholderSceneHint:
        'Official 15–16s showcase slot — modern digital interfaces, responsive layouts, and interactive 3D web previews.',
      placeholderSlotPath: '/videos/web-development.mp4',
    },
  },
]

export function getServiceBySlug(slug: string | undefined | null): ServiceDefinition | null {
  if (!slug) return null
  return SERVICES_DATA.find((service) => service.slug === slug) ?? null
}

export function getServiceByPath(pathname: string): ServiceDefinition | null {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  const match = /^\/services\/([^/]+)$/.exec(normalized)
  if (!match) return null
  return getServiceBySlug(match[1])
}

export function getAdjacentServices(slug: ServiceSlug): {
  prev: ServiceDefinition
  next: ServiceDefinition
} {
  const index = SERVICES_DATA.findIndex((s) => s.slug === slug)
  const safeIndex = index === -1 ? 0 : index
  const prev = SERVICES_DATA[(safeIndex - 1 + SERVICES_DATA.length) % SERVICES_DATA.length]
  const next = SERVICES_DATA[(safeIndex + 1) % SERVICES_DATA.length]
  return { prev, next }
}
