# Media and Content Inventory

## 1. Source Files Reviewed

1. `VSIT-Logo Name-png.png`: supplied corporate logo for Varun Shree Infotech Pvt. Ltd., 2298 by 378 pixels, RGBA with opaque white background.
   - Full artwork bounding box: x 31 to 2272, y 40 to 327.
   - Left monogram bounding box (x under 235): x 31 to 198, y 40 to 295.
   - Sampled brand colors from logo pixels: purple monogram `#612268`, purple brush stroke `#864388`, orange script and swoosh `#F47A2D` / `#F27B30`.
2. `media/Varun Systems Company Profile.pdf` (PDF1, 27 pages): detailed service pages, Why Choose Us, About Us, Sectors, and two client logo pages.
3. `media/Varun Systems_Company Profile.pdf` (PDF2, 6 pages): newer six-pillar service structure, expanded sector classification, Moosapet address, and consolidated client logo page.
4. Excluded workspace folders: `media/our products/`, `media/our expertise images/`, and `media/vs brands logos/` were inspected and excluded under project rule 2.5 because they contain watermarked third-party stock assets, AI-generated imagery, and third-party brand logos not permitted for display. Reference screenshots and recordings in `media/` were reviewed for layout pacing only and are not reproduced.

## 2. Clean Photograph Asset Catalogue (from PDF1 and PDF2)

| Asset ID | Source File | Native Pixels | Aspect / Orientation | Assigned Site Use |
|---|---|---|---|---|
| `cover-laptop` | `pdf1-p01-x37.png` | 657 by 772 | Portrait 5:6 | Request a quote and Contact highlight card (max display width 650 px) |
| `about-team` | `pdf1-p06-x95.png` | 1128 by 693 | Landscape 16:10 | About page hero |
| `why-choose-laptop` | `pdf1-p07-x107.png` | 499 by 806 | Portrait 5:8 | Home Why Organisations Choose Us portrait inset (max width 520 px) |
| `it-infra-office` | `pdf1-p08-x146.png` | 720 by 1108 | Portrait 2:3 | IT Infrastructure Solutions pillar hero |
| `amc-review` | `pdf1-p09-x158.png` | 720 by 1108 | Portrait 2:3 | AMC and Support Services pillar hero |
| `corporate-office` | `pdf1-p10-x169.png` | 722 by 1021 | Portrait 7:10 | Corporate, IT and Healthcare sector; Facility Management |
| `copier-hand` | `pdf1-p11-x189.png` | 1241 by 735 | Landscape 16:9 | Printers, Copiers and Peripherals hero; Desktops, Laptops and Workstations section |
| `workspace-open` | `pdf1-p12-x205.png` | 1241 by 727 | Landscape 16:9 | Computer and Laptop Maintenance and Repair hero; Desktops, Laptops and Workstations hero |
| `network-engineer` | `pdf1-p13-x220.png` | 507 by 585 | Square-portrait | Networking and Security Solutions pillar (card / side visual, max width 560 px) |
| `server-aisle-tech` | `pdf1-p14-x236.png` | 845 by 391 | Wide banner | Data Center and Power Solutions pillar hero; UPS Systems feature |
| `lab-monitors-strip` | `pdf1-p14-x238.png` | 395 by 1755 | Tall vertical strip | Annual Maintenance Contracts side strip (narrow crop, max width 420 px) |
| `patch-cables` | `pdf1-p15-x258.png` | 454 by 1047 | Tall portrait | Structured Cabling and LAN hero; Network Security card |
| `av-meeting-duotone` | `pdf1-p16-x273.png` | 819 by 1227 | Portrait 2:3 | Retinted to brand purple duotone for Interactive Flat Panels hero |
| `cctv-cameras` | `pdf1-p17-x291.png` | 1130 by 730 | Landscape 3:2 | CCTV Surveillance Systems hero |
| `security-lens` | `pdf1-p18-x310.png` | 858 by 878 | Square 1:1 | Surveillance and Access Control pillar hero; Enterprise Fire Alarm Detection |
| `cloud-devices` | `pdf1-p20-cloud-illustration.png` | 1698 by 1367 | Landscape 5:4 | Cloud Managed Services hero (extracted vector graphic without source text) |
| `server-cabinets` | `pdf1-p21-x396.png` | 1102 by 1236 | Portrait 9:10 | Servers and Storage Solutions hero; Server Racks and Data Center Infrastructure |
| `factory-managers` | `pdf1-p22-x409.png` | 800 by 851 | Square 1:1 | Manufacturing and Industrial sector; Facility Management hero |
| `factory-robot-thumb` | `pdf1-p22-x411.png` | 294 by 294 | Square 1:1 | Small thumbnail for Manufacturing sector services (max width 300 px) |
| `site-engineers` | `pdf1-p23-x422.png` | 594 by 638 | Square 1:1 | Manpower Supply hero; Infrastructure, Logistics and Hospitality sector |
| `laptop-sunlit` | `pdf2-p04-x56.png` | 423 by 422 | Square 1:1 | Sectors hub card / Wireless and WAN Networking card (max width 460 px) |
| `contract-signing` | `pdf2-p05-x69.png` | 1024 by 550 | Wide landscape | Clients hero banner; Annual Maintenance Contracts hero |
| `tower-building` | `pdf2-p06-x115.png` | 1241 by 1037 | Landscape 6:5 | Contact page banner; Home sectors feature; Solutions hub |
| `students-thumb` | `pdf1-p02-x60.png` | 301 by 302 | Square 1:1 | Small thumbnail for Government and Educational sector (max width 300 px) |
| `desk-laptop-thumb` | `pdf1-p02-x62.png` | 301 by 302 | Square 1:1 | Small thumbnail for Service Request / Support (max width 300 px) |
| `iso-devices-thumb` | `pdf1-p02-x69.png` | 385 by 556 | Portrait thumbnail | Small thumbnail for Networking / Infrastructure overview (max width 385 px) |

Discarded from `assets-source/`: old "Varun Systems" logos (`pdf1-p01-x43-m41`, `pdf1-p27-x582`, `pdf2-p01-x12-m13`, `pdf2-p06-x116`), PDF2 page 3 infographic tiles (`pdf2-p03-x36` to `x41`), solid/gradient shapes (`pdf1-p08-x131`, `x137`, `x143`, `pdf1-p10-x172`), raw grayscale smask files, and the duplicate ESIC logo (`pdf2-p05-x88-m89`).

## 3. Client Logo Inventory (27 Distinct Organisations)

All preferred logos come from PDF2 page 5, supplemented by `DigiFlex` (`pdf1-p26-x572.png`) which is rasterised in PDF1. `The Work Spaces` (`pdf2-p05-x81-m82.png`) is a white-on-transparent mask overlaid on a dark navy tile (`rgb(4, 28, 64)` `#041C40`) in the PDF; it is composited onto `#041C40` during image processing so it remains legible.

1. ESIC (Employees' State Insurance Corporation) - `pdf2-p05-x76-m77.png` (238 by 238)
2. Krishna University - `pdf2-p05-x78.png` (214 by 222)
3. A.P. State Police Housing Corporation Limited - `pdf2-p05-x79.png` (254 by 250)
4. College of Agriculture - `pdf2-p05-x93-m94.png` (139 by 189)
5. Educational institution (name to confirm) - `pdf2-p05-x91-m92.png` (160 by 160)
6. Andhra Pradesh State Council of Higher Education (APSCHE) - `pdf2-p05-x80.png` (256 by 191)
7. The Work Spaces - `pdf2-p05-x81-m82.png` (222 by 173, composited on `#041C40`)
8. Sri Balasai Degree College, Machilipatnam - `pdf2-p05-x83.png` (205 by 205)
9. Vessella Group - `pdf2-p05-x111.png` (181 by 147)
10. Future Trends - `pdf2-p05-x98.png` (284 by 46)
11. Raghava Constructions Engineers and Contractors - `pdf2-p05-x84.png` (269 by 203)
12. PLR Projects - `pdf2-p05-x85-m86.png` (256 by 141)
13. NIMS Multispeciality Hospital - `pdf2-p05-x87.png` (189 by 189)
14. IIRM (a joint initiative of IRDAI and the Government of Telangana) - `pdf2-p05-x97.png` (214 by 214)
15. KYB - `pdf2-p05-x105.png` (225 by 75)
16. Hyderabad Metropolitan Water Supply and Sewerage Board (HMWSSB) - `pdf2-p05-x90.png` (205 by 205)
17. Osmania University - `pdf2-p05-x100-m101.png` (195 by 163)
18. Praneeth Group - `pdf2-p05-x102.png` (225 by 118)
19. Cambridge High School - `pdf2-p05-x106-m107.png` (163 by 163)
20. iSprout Inspiring Workspaces - `pdf2-p05-x108.png` (194 by 194)
21. SPCA - `pdf2-p05-x109.png` (219 by 164)
22. Vaibhavi - `pdf2-p05-x99.png` (300 by 69)
23. Mazi Zen Clinical Research - `pdf2-p05-x95.png` (238 by 150)
24. Krishi Vigyan Kendra - `pdf2-p05-x96.png` (234 by 138)
25. DigiFlex - `pdf1-p26-x572.png` (248 by 137)
26. VRK Infrastructure and Constructions India Pvt. Ltd. - `pdf2-p05-x103.png` (214 by 109)
27. AVL Construction Group - `pdf2-p05-x110.png` (189 by 189)

## 4. Content Map (Source Pages to Website Pages)

- `/` (Home): PDF2 page 3 pillars and taglines, PDF2 page 5 client logos, PDF1 page 7 why choose us, PDF2 page 4 sectors, PDF1 page 10 and 14 AMC highlights.
- `/about/`: PDF1 page 6, PDF1 page 7, PDF1 page 27 quality statement, PDF2 page 2.
- `/solutions/`: PDF2 page 3 overview of the six pillars.
- Pillar 1 (`/solutions/it-infrastructure/`): PDF2 page 3, PDF1 page 8 and page 9, covering `desktops-laptops-workstations`, `servers-and-storage`, `printers-copiers-peripherals`.
- Pillar 2 (`/solutions/networking-and-security/`): PDF2 page 3, PDF1 page 13 and page 15, covering `structured-cabling-and-lan`, `wireless-and-wan-networking`, `network-security`.
- Pillar 3 (`/solutions/enterprise-av-and-collaboration/`): PDF2 page 3, PDF1 page 16 and page 18, covering `interactive-flat-panels`, `public-address-systems`.
- Pillar 4 (`/solutions/surveillance-and-access-control/`): PDF2 page 3, PDF1 page 17, 18, 19, covering `cctv-surveillance`, `biometric-attendance`, `access-control-systems`, `fire-alarm-detection`.
- Pillar 5 (`/solutions/data-center-and-power/`): PDF2 page 3, PDF1 page 11, 20, 21, covering `ups-systems`, `data-center-infrastructure`, `cloud-managed-services`.
- Pillar 6 (`/solutions/amc-and-support/`): PDF2 page 3, PDF1 page 9, 10, 12, 14, 22, 23, covering `annual-maintenance-contracts`, `computer-and-laptop-repair`, `facility-management`, `manpower-supply`.
- `/sectors/` and 4 sector children: PDF2 page 4, PDF1 page 24, client mapping per section 8.6.
- `/clients/`: PDF2 page 5 and PDF1 page 25 and 26.
- `/contact/`: PDF2 page 1 and page 6 address, PDF1 page 1 phones.
- `/request-a-quote/`, `/service-request/`, `/faq/`, `/privacy-policy/`, `/terms-of-use/`, `/sitemap/`, `/404.html`, `/thank-you/`: built per sections 8.8 through 8.12.
