import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const LOGO_SRC = path.join(ROOT, 'VSIT-Logo Name-png.png');
const OUT_BRAND = path.join(ROOT, 'public/images/brand');
const OUT_PHOTOS = path.join(ROOT, 'public/images/photos');
const OUT_CLIENTS = path.join(ROOT, 'public/images/clients');
const OUT_DATA = path.join(ROOT, 'src/data');

fs.mkdirSync(OUT_BRAND, { recursive: true });
fs.mkdirSync(OUT_PHOTOS, { recursive: true });
fs.mkdirSync(OUT_CLIENTS, { recursive: true });
fs.mkdirSync(OUT_DATA, { recursive: true });

/**
 * Remove opaque white background from the supplied logo and de-halo semi-transparent edges.
 */
async function buildTransparentLogoBuffer(srcPath, cropRegion = null) {
  let pipeline = sharp(srcPath).ensureAlpha();
  if (cropRegion) {
    pipeline = pipeline.extract(cropRegion);
  }
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);

  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const origA = out[i + 3];
    if (origA === 0) continue;

    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const sat = maxC - minC;

    // Pixels that are near-white and low-saturation belong to the opaque white background.
    // Smooth ramp from minC 226 (opaque) to minC 250 (transparent) when saturation is low.
    let alphaFactor = 1.0;
    if (minC > 224 && sat < 36) {
      const whiteness = (minC - 224) / (250 - 224);
      const lowSatWeight = 1 - sat / 36;
      alphaFactor = Math.max(0, 1 - whiteness * lowSatWeight * 1.15);
    }

    const newA = Math.round(origA * alphaFactor);
    out[i + 3] = newA;

    // Un-premultiply white halo on semi-transparent edges.
    if (newA > 0 && newA < 255) {
      const aNorm = newA / 255;
      out[i] = Math.max(0, Math.min(255, Math.round((r - (1 - aNorm) * 255) / aNorm)));
      out[i + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - aNorm) * 255) / aNorm)));
      out[i + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - aNorm) * 255) / aNorm)));
    }
  }

  return sharp(out, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  });
}

async function processLogoAndOg() {
  const transparentLogo = await buildTransparentLogoBuffer(LOGO_SRC);
  const trimmedBuf = await transparentLogo
    .trim({ threshold: 10 })
    .extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const meta = await sharp(trimmedBuf).metadata();
  const widths = [600, 1200];

  for (const w of widths) {
    const resized = sharp(trimmedBuf).resize({ width: w, withoutEnlargement: true });
    await resized.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT_BRAND, `logo-${w}.webp`));
    await resized.clone().png({ compressionLevel: 9 }).toFile(path.join(OUT_BRAND, `logo-${w}.png`));
  }

  const ratio = meta.height / meta.width;
  const logo600Height = Math.round(600 * ratio);
  const logo1200Height = Math.round(1200 * ratio);

  // Build single 1200x630 og-default.png on clean mist/white surface.
  const ogLogo = await sharp(trimmedBuf).resize({ width: 760 }).png().toBuffer();
  const ogLogoMeta = await sharp(ogLogo).metadata();

  const ogSvg = Buffer.from(
    `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#F6F1F8"/>
      <rect x="64" y="64" width="1072" height="502" rx="8" fill="#FFFFFF" stroke="#C3A5D0" stroke-width="2"/>
      <rect x="64" y="64" width="1072" height="12" fill="#612268"/>
      <rect x="64" y="554" width="1072" height="12" fill="#F27B30"/>
      <text x="600" y="388" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="700" fill="#14213D">Varun Shree Infotech Pvt. Ltd.</text>
      <text x="600" y="442" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="500" fill="#4A4F63">IT Infrastructure, Networking, Security, AV and Maintenance</text>
      <text x="600" y="492" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="#612268">Hyderabad, Telangana and Andhra Pradesh</text>
    </svg>`
  );

  await sharp(ogSvg)
    .composite([
      {
        input: ogLogo,
        top: Math.round(215 - ogLogoMeta.height / 2),
        left: Math.round((1200 - ogLogoMeta.width) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(ROOT, 'public/og-default.png'));

  return {
    widths: [600, 1200],
    aspectWidth: 600,
    aspectHeight: logo600Height,
    dimensions: {
      600: { width: 600, height: logo600Height },
      1200: { width: 1200, height: logo1200Height },
    },
  };
}

/**
 * Retint the cyan/magenta duotone image from PDF1 page 16 into brand purple duotone.
 */
async function retintDuotoneToPurple(srcPath) {
  const { data, info } = await sharp(srcPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(data.length);
  // Dark shadow #3E1445 -> Midtone #612268 -> Highlight #F6F1F8
  const stops = [
    { t: 0.0, r: 62, g: 20, b: 69 },
    { t: 0.45, r: 112, g: 48, b: 120 },
    { t: 0.78, r: 195, g: 165, b: 208 },
    { t: 1.0, r: 246, g: 241, b: 248 },
  ];

  for (let i = 0; i < data.length; i += 3) {
    const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    let s0 = stops[0];
    let s1 = stops[stops.length - 1];
    for (let k = 0; k < stops.length - 1; k++) {
      if (lum >= stops[k].t && lum <= stops[k + 1].t) {
        s0 = stops[k];
        s1 = stops[k + 1];
        break;
      }
    }
    const localT = s1.t === s0.t ? 0 : (lum - s0.t) / (s1.t - s0.t);
    out[i] = Math.round(s0.r + (s1.r - s0.r) * localT);
    out[i + 1] = Math.round(s0.g + (s1.g - s0.g) * localT);
    out[i + 2] = Math.round(s0.b + (s1.b - s0.b) * localT);
  }

  return sharp(out, {
    raw: { width: info.width, height: info.height, channels: 3 },
  });
}

const PHOTOS = [
  {
    id: 'cover-laptop',
    src: 'assets-source/pdf1/pdf1-p01-x37.png',
    alt: 'Hands typing on a laptop beside a cup of coffee on a speckled desk',
  },
  {
    id: 'about-team',
    src: 'assets-source/pdf1/pdf1-p06-x95.png',
    alt: 'Office colleagues collaborating at desks with dual monitors and laptops',
  },
  {
    id: 'why-choose-laptop',
    src: 'assets-source/pdf1/pdf1-p07-x107.png',
    alt: 'Three colleagues gathered around a laptop screen in an office',
  },
  {
    id: 'it-infra-office',
    src: 'assets-source/pdf1/pdf1-p08-x146.png',
    alt: 'Specialist smiling while working on a laptop at an office workstation',
  },
  {
    id: 'amc-review',
    src: 'assets-source/pdf1/pdf1-p09-x158.png',
    alt: 'Colleagues reviewing information together on a laptop in a bright office',
  },
  {
    id: 'corporate-office',
    src: 'assets-source/pdf1/pdf1-p10-x169.png',
    alt: 'Modern corporate conference room and open office seating overlooking a city skyline',
  },
  {
    id: 'copier-hand',
    src: 'assets-source/pdf1/pdf1-p11-x189.png',
    alt: 'Hand operating the control panel of an enterprise multifunction copier',
  },
  {
    id: 'workspace-open',
    src: 'assets-source/pdf1/pdf1-p12-x205.png',
    alt: 'Colleagues working across desktop monitors and laptops in an open workspace',
  },
  {
    id: 'network-engineer',
    src: 'assets-source/pdf1/pdf1-p13-x220.png',
    alt: 'Engineer reviewing system displays at a dual-monitor workstation',
  },
  {
    id: 'server-aisle-tech',
    src: 'assets-source/pdf1/pdf1-p14-x236.png',
    alt: 'Technician inspecting equipment with a laptop inside a server rack aisle',
  },
  {
    id: 'lab-monitors-strip',
    src: 'assets-source/pdf1/pdf1-p14-x238.png',
    alt: 'Rows of desktop computer monitors arranged on desks inside a computer lab',
  },
  {
    id: 'patch-cables',
    src: 'assets-source/pdf1/pdf1-p15-x258.png',
    alt: 'Close-up of structured network patch cables with active switch port indicator lights',
  },
  {
    id: 'av-meeting-duotone',
    src: 'assets-source/pdf1/pdf1-p16-x273.png',
    duotonePurple: true,
    alt: 'Team seated around a conference table during a presentation and meeting',
  },
  {
    id: 'cctv-cameras',
    src: 'assets-source/pdf1/pdf1-p17-x291.png',
    alt: 'Assortment of dome and bullet CCTV surveillance cameras',
  },
  {
    id: 'security-lens',
    src: 'assets-source/pdf1/pdf1-p18-x310.png',
    alt: 'Close-up of a security camera optical lens assembly',
  },
  {
    id: 'cloud-devices',
    src: 'assets-source/pdf1/pdf1-p20-cloud-illustration.png',
    alt: 'Illustration showing cloud services connected to a workstation, laptop and tablet',
  },
  {
    id: 'server-cabinets',
    src: 'assets-source/pdf1/pdf1-p21-x396.png',
    alt: 'Enclosed server rack cabinets arranged inside a clean data center room',
  },
  {
    id: 'factory-managers',
    src: 'assets-source/pdf1/pdf1-p22-x409.png',
    alt: 'Two operations managers reviewing tablet data inside a manufacturing facility',
  },
  {
    id: 'factory-robot-thumb',
    src: 'assets-source/pdf1/pdf1-p22-x411.png',
    alt: 'Engineers inspecting automated assembly equipment inside a plant',
  },
  {
    id: 'site-engineers',
    src: 'assets-source/pdf1/pdf1-p23-x422.png',
    alt: 'Site engineers wearing safety helmets and reflective vests holding plans',
  },
  {
    id: 'laptop-sunlit',
    src: 'assets-source/pdf2/pdf2-p04-x56.png',
    alt: 'Person typing on a laptop at a sunlit wooden desk',
  },
  {
    id: 'contract-signing',
    src: 'assets-source/pdf2/pdf2-p05-x69.png',
    alt: 'Hands reviewing and signing a printed agreement beside a laptop',
  },
  {
    id: 'tower-building',
    src: 'assets-source/pdf2/pdf2-p06-x115.png',
    alt: 'Modern multi-storey commercial office tower seen from below',
  },
  {
    id: 'students-thumb',
    src: 'assets-source/pdf1/pdf1-p02-x60.png',
    alt: 'Students writing notes at desks during a training session',
  },
  {
    id: 'desk-laptop-thumb',
    src: 'assets-source/pdf1/pdf1-p02-x62.png',
    alt: 'Person working on a laptop beside a desk notebook and coffee cup',
  },
  {
    id: 'iso-devices-thumb',
    src: 'assets-source/pdf1/pdf1-p02-x69.png',
    alt: 'Isometric diagram of servers, cloud storage and connected office endpoints',
  },
  {
    id: 'expertise-it-products',
    src: 'assets-source/vs-images/expertise/it-products-and-supply.jpg',
    alt: 'Enterprise desktops, laptops, servers and IT peripherals arranged for supply',
  },
  {
    id: 'expertise-data-center',
    src: 'assets-source/vs-images/expertise/data-center-and-power-solutions.jpg',
    alt: 'Data center server racks and power protection infrastructure corridor',
  },
  {
    id: 'networking-solutions-team',
    src: 'assets-source/vs-images/networking-solutions-team.webp',
    alt: 'Network engineers configuring switches and structured cabling racks',
  },
  {
    id: 'network-switch',
    src: 'assets-source/vs-images/network-switch.webp',
    alt: 'Enterprise network switch with connected Ethernet patch cables',
  },
  {
    id: 'enterprise-av-collaboration-room',
    src: 'assets-source/vs-images/enterprise-av-collaboration-room.webp',
    alt: 'Corporate meeting room equipped with an interactive display and audio-visual conferencing',
  },
  {
    id: 'meeting-display',
    src: 'assets-source/vs-images/meeting-display.webp',
    alt: 'Large interactive flat panel display in a modern presentation room',
  },
  {
    id: 'cctv-installation-team',
    src: 'assets-source/vs-images/cctv-installation-team.webp',
    alt: 'Security technicians installing and testing CCTV surveillance cameras',
  },
  {
    id: 'cctv-systems',
    src: 'assets-source/vs-images/cctv-systems.webp',
    alt: 'Dome and bullet CCTV surveillance cameras for indoor and perimeter monitoring',
  },
  {
    id: 'data-center-infrastructure-hall',
    src: 'assets-source/vs-images/data-center-infrastructure-hall.jpg',
    alt: 'Rows of enclosed server cabinets inside an enterprise data center hall',
  },
  {
    id: 'ups-server-room',
    src: 'assets-source/vs-images/ups-server-room.jpg',
    alt: 'Uninterruptible power supply units and server racks inside a technical equipment room',
  },
  {
    id: 'annual-maintenance-workshop',
    src: 'assets-source/vs-images/annual-maintenance-workshop.webp',
    alt: 'Engineers testing and servicing workstations and hardware in a maintenance workshop',
  },
  {
    id: 'it-operations-support',
    src: 'assets-source/vs-images/it-operations-support.webp',
    alt: 'IT support engineers monitoring systems and assisting workplace operations',
  },
  {
    id: 'team-workspace',
    src: 'assets-source/vs-images/team-workspace.webp',
    alt: 'Technical and administrative staff collaborating across workstations in an office',
  },
  {
    id: 'desktops-laptops-workstations',
    src: 'assets-source/vs-images/desktops-laptops-workstations.jpg',
    alt: 'Desktop computers, laptops and professional workstations on an office desk',
  },
  {
    id: 'workstations',
    src: 'assets-source/vs-images/workstations.jpg',
    alt: 'High-performance engineering workstation with dual monitors',
  },
  {
    id: 'server-rack',
    src: 'assets-source/vs-images/server-rack.webp',
    alt: 'Structured server rack cabinet with enterprise storage and patch panels',
  },
  {
    id: 'related-server-storage',
    src: 'assets-source/vs-images/related-server-storage.jpg',
    alt: 'Rack-mounted storage arrays and enterprise servers in a server room',
  },
  {
    id: 'printer-office',
    src: 'assets-source/vs-images/printer-office.webp',
    alt: 'Multifunction enterprise printer and copier unit in a corporate office',
  },
  {
    id: 'copier-support',
    src: 'assets-source/vs-images/copier-support.webp',
    alt: 'Technician operating and servicing an office multifunction copier',
  },
  {
    id: 'network-installation-team',
    src: 'assets-source/vs-images/network-installation-team.webp',
    alt: 'Engineers terminating and testing structured LAN cabling in a rack',
  },
  {
    id: 'wired-networks-cabling',
    src: 'assets-source/vs-images/wired-networks-cabling.jpg',
    alt: 'Organised CAT6 Ethernet patch cables connected to network switches',
  },
  {
    id: 'wireless-wifi-access-points',
    src: 'assets-source/vs-images/wireless-wifi-access-points.jpg',
    alt: 'Enterprise Wi-Fi access point mounted for indoor wireless coverage',
  },
  {
    id: 'wide-area-network-wan',
    src: 'assets-source/vs-images/wide-area-network-wan.jpg',
    alt: 'Wide area network routing and multi-site branch connectivity hardware',
  },
  {
    id: 'firewall-proxy-configuration',
    src: 'assets-source/vs-images/firewall-proxy-configuration.jpg',
    alt: 'Network security engineer reviewing firewall and proxy server configuration',
  },
  {
    id: 'cloud-networking-security',
    src: 'assets-source/vs-images/cloud-networking-security.jpg',
    alt: 'Secure network switching and firewall appliance monitoring',
  },
  {
    id: 'educational-classroom-panel',
    src: 'assets-source/vs-images/educational-classroom-panel.jpg',
    alt: 'Interactive flat panel display being used during a classroom presentation',
  },
  {
    id: 'public-address-equipment',
    src: 'assets-source/vs-images/public-address-equipment.jpg',
    alt: 'Commercial public address amplifiers, microphones and speaker hardware',
  },
  {
    id: 'professional-audio-systems-studio',
    src: 'assets-source/vs-images/professional-audio-systems-studio.jpg',
    alt: 'Professional audio mixing console and speaker system setup',
  },
  {
    id: 'dvr-and-nvr-systems',
    src: 'assets-source/vs-images/dvr-and-nvr-systems.jpg',
    alt: 'Digital and network video recording hardware for CCTV surveillance',
  },
  {
    id: 'biometric-attendance-modern',
    src: 'assets-source/vs-images/biometric-attendance-modern.jpg',
    alt: 'Wall-mounted biometric time and attendance terminal at an office entrance',
  },
  {
    id: 'biometric-attendance',
    src: 'assets-source/vs-images/biometric-attendance.jpg',
    alt: 'Technicians installing biometric attendance and access control terminals at an office entrance',
  },
  {
    id: 'biometric-access-installation',
    src: 'assets-source/vs-images/biometric-access-installation.webp',
    alt: 'Electronic access control reader and door security installation',
  },
  {
    id: 'access-control-equipment',
    src: 'assets-source/vs-images/access-control-equipment.jpg',
    alt: 'Access control panels, smart card readers and electronic door locks',
  },
  {
    id: 'fire-installation-support',
    src: 'assets-source/vs-images/fire-installation-support.jpg',
    alt: 'Fire alarm control panel and detection sensors installed on site',
  },
  {
    id: 'fire-alarm-systems-lens',
    src: 'assets-source/vs-images/fire-alarm-systems.webp',
    alt: 'Security and safety detection optical sensor assembly',
  },
  {
    id: 'single-three-phase-ups',
    src: 'assets-source/vs-images/single-three-phase-ups.jpg',
    alt: 'Single-phase and three-phase uninterruptible power supply cabinets',
  },
  {
    id: 'expertise-server-technician',
    src: 'assets-source/vs-images/expertise-server-technician.webp',
    alt: 'Data center technician inspecting server racks with a diagnostic laptop',
  },
  {
    id: 'power-distribution-units',
    src: 'assets-source/vs-images/power-distribution-units.jpg',
    alt: 'Rack-mounted power distribution units for server cabinets',
  },
  {
    id: 'cloud-infrastructure-management',
    src: 'assets-source/vs-images/cloud-infrastructure-management.jpg',
    alt: 'Cloud infrastructure management and server monitoring dashboard',
  },
  {
    id: 'hybrid-virtual-planning',
    src: 'assets-source/vs-images/hybrid-virtual-planning.png',
    alt: 'Cloud Managed Services diagram covering low cost, flexibility, collaboration, software update, mobility, data loss prevention, security, and productivity',
  },
  {
    id: 'server-lan-maintenance',
    src: 'assets-source/vs-images/server-lan-maintenance.jpg',
    alt: 'Engineer performing preventative maintenance on server and LAN equipment',
  },
  {
    id: 'computer-repair',
    src: 'assets-source/vs-images/computer-repair.jpg',
    alt: 'Computer and laptop diagnostic workbench with dual monitors, open desktop tower, and testing tools',
  },
  {
    id: 'computer-desktop-laptop-maintenance',
    src: 'assets-source/vs-images/computer-desktop-laptop-maintenance.jpg',
    alt: 'Hardware diagnostics and component servicing on desktop and laptop computers',
  },
  {
    id: 'infrastructure-optimization',
    src: 'assets-source/vs-images/infrastructure-optimization.jpg',
    alt: 'Facility and IT operations team coordinating building infrastructure maintenance',
  },
  {
    id: 'manpower-workers',
    src: 'assets-source/vs-images/manpower-workers.jpg',
    alt: 'Candidate interview and uniformed technical and operational staff briefing for manpower supply',
  },
  {
    id: 'manpower-supply-enquiries',
    src: 'assets-source/vs-images/manpower-supply-enquiries.jpg',
    alt: 'Operations managers reviewing staffing and technical deployment plans',
  },
  {
    id: 'corporate-private-sectors',
    src: 'assets-source/vs-images/corporate-private-sectors.jpg',
    alt: 'Modern corporate and commercial business complex',
  },
  {
    id: 'government-public-sector',
    src: 'assets-source/vs-images/government-public-sector.jpg',
    alt: 'Public sector institutional building and administrative campus',
  },
  {
    id: 'industries-private-sector',
    src: 'assets-source/vs-images/industries/private-sector.jpg',
    alt: 'Corporate office and healthcare facility workspace',
  },
  {
    id: 'industries-manufacturing',
    src: 'assets-source/vs-images/industries/manufacturing-industrial-sector.png',
    alt: 'Manufacturing plant floor with automated industrial equipment',
  },
  {
    id: 'industries-infrastructure',
    src: 'assets-source/vs-images/industries/infrastructure-service-sector.jpg',
    alt: 'Infrastructure, logistics and hospitality commercial development',
  },
];

async function processPhotos() {
  const mediaManifest = {};
  const candidateWidths = [400, 600, 800, 1200, 1600];

  for (const item of PHOTOS) {
    const srcAbs = path.join(ROOT, item.src);
    const meta = await sharp(srcAbs).metadata();
    const nativeW = meta.width;
    const nativeH = meta.height;

    const validWidths = candidateWidths.filter((w) => w <= nativeW);
    if (!validWidths.includes(nativeW)) {
      if (validWidths.length === 0 || nativeW > validWidths[validWidths.length - 1]) {
        validWidths.push(nativeW);
      }
    }
    validWidths.sort((a, b) => a - b);

    const basePipe = item.duotonePurple ? await retintDuotoneToPurple(srcAbs) : sharp(srcAbs);
    const baseBuf = await basePipe.png().toBuffer();

    const files = {};
    for (const w of validWidths) {
      const filename = `${item.id}-${w}.webp`;
      await sharp(baseBuf)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 72, effort: 6 })
        .toFile(path.join(OUT_PHOTOS, filename));
      files[w] = `/images/photos/${filename}`;
    }

    mediaManifest[item.id] = {
      id: item.id,
      alt: item.alt,
      nativeWidth: nativeW,
      nativeHeight: nativeH,
      widths: validWidths,
      defaultSrc: files[validWidths[validWidths.length - 1]],
      files,
    };
  }

  return mediaManifest;
}

const CLIENTS = [
  {
    slug: 'esic',
    name: "ESIC (Employees' State Insurance Corporation)",
    alt: "ESIC Employees' State Insurance Corporation logo",
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x76-m77.png',
    confirmName: false,
  },
  {
    slug: 'krishna-university',
    name: 'Krishna University',
    alt: 'Krishna University logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x78.png',
    confirmName: false,
  },
  {
    slug: 'ap-state-police-housing-corporation',
    name: 'A.P. State Police Housing Corporation Limited',
    alt: 'A.P. State Police Housing Corporation Limited logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x79.png',
    confirmName: false,
  },
  {
    slug: 'college-of-agriculture',
    name: 'College of Agriculture',
    alt: 'College of Agriculture logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x93-m94.png',
    confirmName: false,
  },
  {
    slug: 'educational-institution-seal',
    name: 'Educational institution (name to confirm)',
    alt: 'Educational institution seal logo, name to confirm',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x91-m92.png',
    confirmName: true,
  },
  {
    slug: 'apsche',
    name: 'Andhra Pradesh State Council of Higher Education (APSCHE)',
    alt: 'Andhra Pradesh State Council of Higher Education APSCHE logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x80.png',
    confirmName: false,
  },
  {
    slug: 'the-work-spaces',
    name: 'The Work Spaces',
    alt: 'The Work Spaces logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x81-m82.png',
    compositeBg: { r: 4, g: 28, b: 64, alpha: 1 },
    confirmName: false,
  },
  {
    slug: 'sri-balasai-degree-college',
    name: 'Sri Balasai Degree College, Machilipatnam',
    alt: 'Sri Balasai Degree College Machilipatnam logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x83.png',
    confirmName: false,
  },
  {
    slug: 'vessella-group',
    name: 'Vessella Group',
    alt: 'Vessella Group logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x111.png',
    confirmName: false,
  },
  {
    slug: 'future-trends',
    name: 'Future Trends',
    alt: 'Future Trends logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x98.png',
    confirmName: false,
  },
  {
    slug: 'raghava-constructions',
    name: 'Raghava Constructions Engineers and Contractors',
    alt: 'Raghava Constructions Engineers and Contractors logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x84.png',
    confirmName: false,
  },
  {
    slug: 'plr-projects',
    name: 'PLR Projects',
    alt: 'PLR Projects logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x85-m86.png',
    confirmName: false,
  },
  {
    slug: 'nims-multispeciality-hospital',
    name: 'NIMS Multispeciality Hospital',
    alt: 'NIMS Multispeciality Hospital logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x87.png',
    confirmName: false,
  },
  {
    slug: 'iirm',
    name: 'IIRM (a joint initiative of IRDAI and the Government of Telangana)',
    alt: 'IIRM joint initiative of IRDAI and Government of Telangana logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x97.png',
    confirmName: false,
  },
  {
    slug: 'kyb',
    name: 'KYB',
    alt: 'KYB logo',
    sector: 'manufacturing-and-industrial',
    src: 'assets-source/pdf2/pdf2-p05-x105.png',
    confirmName: false,
  },
  {
    slug: 'hmwssb',
    name: 'Hyderabad Metropolitan Water Supply and Sewerage Board (HMWSSB)',
    alt: 'Hyderabad Metropolitan Water Supply and Sewerage Board HMWSSB logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x90.png',
    confirmName: false,
  },
  {
    slug: 'osmania-university',
    name: 'Osmania University',
    alt: 'Osmania University logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x100-m101.png',
    confirmName: false,
  },
  {
    slug: 'praneeth-group',
    name: 'Praneeth Group',
    alt: 'Praneeth Group logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x102.png',
    confirmName: false,
  },
  {
    slug: 'cambridge-high-school',
    name: 'Cambridge High School',
    alt: 'Cambridge High School logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x106-m107.png',
    confirmName: false,
  },
  {
    slug: 'isprout',
    name: 'iSprout Inspiring Workspaces',
    alt: 'iSprout Inspiring Workspaces logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x108.png',
    confirmName: false,
  },
  {
    slug: 'spca',
    name: 'SPCA',
    alt: 'SPCA logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x109.png',
    confirmName: false,
  },
  {
    slug: 'vaibhavi',
    name: 'Vaibhavi',
    alt: 'Vaibhavi logo',
    sector: null,
    src: 'assets-source/pdf2/pdf2-p05-x99.png',
    confirmName: false,
  },
  {
    slug: 'mazi-zen-clinical-research',
    name: 'Mazi Zen Clinical Research',
    alt: 'Mazi Zen Clinical Research logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf2/pdf2-p05-x95.png',
    confirmName: false,
  },
  {
    slug: 'krishi-vigyan-kendra',
    name: 'Krishi Vigyan Kendra',
    alt: 'Krishi Vigyan Kendra logo',
    sector: 'government',
    src: 'assets-source/pdf2/pdf2-p05-x96.png',
    confirmName: false,
  },
  {
    slug: 'digiflex',
    name: 'DigiFlex',
    alt: 'DigiFlex logo',
    sector: 'corporate-and-healthcare',
    src: 'assets-source/pdf1/pdf1-p26-x572.png',
    confirmName: false,
  },
  {
    slug: 'vrk-infrastructure',
    name: 'VRK Infrastructure and Constructions India Pvt. Ltd.',
    alt: 'VRK Infrastructure and Constructions India Pvt. Ltd. logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x103.png',
    confirmName: false,
  },
  {
    slug: 'avl-construction-group',
    name: 'AVL Construction Group',
    alt: 'AVL Construction Group logo',
    sector: 'infrastructure-and-hospitality',
    src: 'assets-source/pdf2/pdf2-p05-x110.png',
    confirmName: false,
  },
];

async function processClients() {
  const outputList = [];

  for (const c of CLIENTS) {
    const srcAbs = path.join(ROOT, c.src);
    let pipe = sharp(srcAbs);

    if (c.compositeBg) {
      pipe = pipe
        .flatten({ background: c.compositeBg })
        .extend({
          top: 14,
          bottom: 14,
          left: 16,
          right: 16,
          background: c.compositeBg,
        });
    }

    const resizedBuf = await pipe
      .resize({ width: 280, height: 180, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90, alphaQuality: 100 })
      .toBuffer();

    const outMeta = await sharp(resizedBuf).metadata();
    const outFile = path.join(OUT_CLIENTS, `${c.slug}.webp`);
    fs.writeFileSync(outFile, resizedBuf);

    outputList.push({
      slug: c.slug,
      name: c.name,
      alt: c.alt,
      sector: c.sector,
      src: `/images/clients/${c.slug}.webp`,
      width: outMeta.width,
      height: outMeta.height,
      confirmName: c.confirmName,
    });
  }

  return outputList;
}

async function main() {
  const logoMeta = await processLogoAndOg();
  const photosManifest = await processPhotos();
  const clientsList = await processClients();

  fs.writeFileSync(
    path.join(OUT_DATA, 'media.json'),
    JSON.stringify({ logo: logoMeta, photos: photosManifest }, null, 2) + '\n',
    'utf-8'
  );
  fs.writeFileSync(
    path.join(OUT_DATA, 'clients.json'),
    JSON.stringify(clientsList, null, 2) + '\n',
    'utf-8'
  );

  console.log(`Built brand logo, OG image, ${Object.keys(photosManifest).length} photos, and ${clientsList.length} client logos.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
