import activationImg from '../assets/moments/moment-activation.jpg'
import concertImg from '../assets/moments/moment-concert.jpg'
import designImg from '../assets/moments/moment-design.jpg'
import digitalImg from '../assets/moments/moment-digital.jpg'
import installationImg from '../assets/moments/moment-installation.jpg'
import productionImg from '../assets/moments/moment-production.jpg'

export interface CompanyMoment {
  id: string
  title: string
  description: string
  image: string
  alt: string
}

/**
 * Temporary demo gallery moments representing creative-agency experiences.
 * Replace image imports and captions with official LELANIT photography when available.
 */
export const COMPANY_MOMENTS: CompanyMoment[] = [
  {
    id: 'concert-production',
    title: 'Live Stage & Lighting',
    description:
      'Demo moment showcasing architectural concert lighting and atmospheric stage direction.',
    image: concertImg,
    alt: 'Live concert stage silhouettes framed by violet and blue architectural lighting',
  },
  {
    id: 'brand-activation',
    title: 'Spatial Brand Activation',
    description:
      'Demo moment highlighting immersive physical environments designed for audience engagement.',
    image: activationImg,
    alt: 'Illuminated geometric monoliths inside a dark experiential gallery space',
  },
  {
    id: 'creative-production',
    title: 'Behind the Camera',
    description:
      'Demo moment from studio film capture, lighting craft, and narrative video production.',
    image: productionImg,
    alt: 'Matte black cinema camera rig in a dark studio with subtle violet and blue rim light',
  },
  {
    id: 'graphic-identity',
    title: 'Identity & Print Craft',
    description:
      'Demo moment exploring tactile material swatches, typography systems, and visual direction.',
    image: designImg,
    alt: 'Minimalist dark studio desk with tactile black swatches and typographic grid prints',
  },
  {
    id: 'visual-installation',
    title: 'Kinetic Light Installation',
    description:
      'Demo moment blending spatial geometry, projection mapping, and reflective architectural depth.',
    image: installationImg,
    alt: 'Glowing violet and blue geometric projection lines reflected on dark gallery glass',
  },
  {
    id: 'digital-experience',
    title: 'Digital Craft & Web',
    description:
      'Demo moment inside interactive interface prototyping, layout architecture, and web design.',
    image: digitalImg,
    alt: 'Dark-mode creative studio workstation displaying minimalist geometric wireframe grids',
  },
]
