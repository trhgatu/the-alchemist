import { Project } from "@/types";
import { ProjectTypeEnum } from "../enums";

const IMG = "/assets/images/craftings";

type Text = Pick<Project, "description" | "credit" | "origin" | "reflection">;

// What stays the same in every language
const WORKS: Omit<Project, keyof Text>[] = [
  {
    _id: "proj-1",
    slug: "magnum-opus",
    name: "Magnum Opus",
    thumbnail: `${IMG}/magnum-opus.webp`,
    images: [
      `${IMG}/magnum-opus.webp`,
      `${IMG}/magnum-opus-architecture.webp`,
      `${IMG}/magnum-opus-sign-in.webp`,
    ],
    tech: [
      { name: "TypeScript" },
      { name: "NestJS" },
      { name: "Next.js" },
      { name: "PostgreSQL & Prisma" },
      { name: "Redis & BullMQ" },
      { name: "Docker" },
    ],
    category: "Full-Stack",
    projectStatus: "In Progress",
    status: "published",
    link: "https://www.magnum-opus.dev",
    repo: "https://github.com/trhgatu/magnum-opus",
    featured: true,
    year: "2026",
  },
  {
    _id: "proj-2",
    slug: "the-ronin",
    name: "The Ronin",
    thumbnail: `${IMG}/the-ronin.webp`,
    images: [
      `${IMG}/the-ronin.webp`,
      `${IMG}/the-ronin-lake.webp`,
      `${IMG}/the-ronin-philosophy.webp`,
      `${IMG}/the-ronin-summons.webp`,
    ],
    tech: [
      { name: "Next.js" },
      { name: "React Three Fiber" },
      { name: "OGL" },
      { name: "GSAP" },
      { name: "Lenis" },
      { name: "Tailwind CSS" },
    ],
    category: "Frontend",
    projectStatus: "Completed",
    status: "published",
    link: "https://trhgatu.tech",
    repo: "https://github.com/trhgatu/thatu",
    featured: true,
    year: "2026",
  },
  {
    _id: "proj-3",
    slug: "kim-khanh",
    name: "Kim Khanh",
    thumbnail: `${IMG}/kim-khanh.webp`,
    images: [
      `${IMG}/kim-khanh.webp`,
      `${IMG}/kim-khanh-about.webp`,
      `${IMG}/kim-khanh-journey.webp`,
      `${IMG}/kim-khanh-notes.webp`,
    ],
    tech: [
      { name: "Next.js" },
      { name: "Three.js" },
      { name: "OGL" },
      { name: "GSAP" },
      { name: "Lenis" },
      { name: "Tailwind CSS" },
    ],
    category: "Frontend",
    projectStatus: "Completed",
    status: "published",
    link: "https://kimkhanh-portfolio.vercel.app/",
    repo: "https://github.com/trhgatu/kimkhanh-portfolio",
    featured: true,
    year: "2026",
  },
  {
    _id: "proj-4",
    slug: "the-alchemist",
    name: "The Alchemist",
    thumbnail: `${IMG}/the-alchemist.webp`,
    images: [
      `${IMG}/the-alchemist.webp`,
      `${IMG}/the-alchemist-hero.webp`,
      `${IMG}/the-alchemist-journal.webp`,
      `${IMG}/the-alchemist-desert.webp`,
    ],
    tech: [
      { name: "Next.js" },
      { name: "React Three Fiber" },
      { name: "OGL" },
      { name: "GSAP" },
      { name: "Zustand" },
      { name: "Tailwind CSS" },
    ],
    category: "Frontend",
    projectStatus: "Completed",
    status: "published",
    link: "https://thatu.is-a.dev",
    repo: "https://github.com/trhgatu/the-alchemist",
    featured: true,
    year: "2025–2026",
  },
];

const TEXT: Record<"en" | "vi", Record<string, Text>> = {
  en: {
    "magnum-opus": {
      description:
        "Life itself is the raw material of a great work. True to its name, this is a private space to listen closely to yourself through each passing day—from the quietest moments to the steady, patient effort of changing from within.",
      origin:
        "No off-the-shelf app truly understands how a person runs their own life. Instead of squeezing myself into someone else's template, I chose to design a personal system from scratch—quiet enough to face myself honestly each night, disciplined enough to keep my own promises, and deep enough to see where my time is actually going.",
      reflection:
        "This is the project I have lived with the longest, and the one that asks me to be honest and serious with myself every single day. Building a private room to step into each evening feels like keeping a long-term promise—slowing down to truly see how a day unfolded instead of letting the weeks slip by.",
    },
    "the-ronin": {
      description:
        "My portfolio, told as the story of a masterless samurai wandering between sumi-e ink and white snow.",
      origin:
        "Most SaaS-style portfolios today look like résumés dressed up with effects. After stumbling upon Vagabond and Miyamoto Musashi's twenty-one precepts of Dokkōdō, I wanted to weave that same ethos of restraint and self-forging into my own introduction—turning each chapter of the site into an honest slice of my path.",
      reflection:
        "There was a deep satisfaction in telling my journey as a complete story rather than a dry résumé—a place where every line wasn't written to show off, but to stay faithful to discipline and clarity.",
    },
    "kim-khanh": {
      description:
        "Made for Kim Khanh. A scrapbook of flowers, places and small everyday joys, kept as gently as petals pressed between pages.",
      origin:
        "I wanted to build a bespoke botanical archive—something with the warmth of tactile paper and pressed flowers rather than a generic profile or template.",
      reflection:
        "It felt unhurried from start to finish—less like building a product and more like arranging pressed flowers on paper, trying to preserve a warm afternoon without overthinking it.",
      credit: '3D model "Rhododendron - Azalea" by Nestaeric on Sketchfab, licensed CC BY 4.0.',
    },
    "the-alchemist": {
      description:
        "The book in your hands—inspired by The Alchemist's search for treasure, yet written out of my own years of learning to make things.",
      origin:
        "The Alchemist stayed with me through uncertain crossroads. Turning that alchemy metaphor into a living forge felt like the truest way to tell my own story.",
      reflection:
        "Building this felt like looking back at an earlier version of myself—still curious, still stubborn, finally realizing the treasure was never at the end of the road, but in every hour spent forging things by hand.",
    },
  },
  vi: {
    "magnum-opus": {
      description:
        "Đời sống là nguyên liệu của một đại tác phẩm. Đúng như tên gọi của nó, đây là một không gian riêng tư để lắng nghe chính mình qua từng ngày trôi qua—từ những điều thầm lặng nhất đến những nỗ lực bền bỉ để tự thay đổi.",
      origin:
        "Không có phần mềm có sẵn nào hiểu hết cách một người vận hành cuộc sống của họ. Thay vì ép mình vừa vặn với khuôn mẫu của người khác, tôi chọn tự thiết kế một hệ thống riêng từ con số không—đủ tĩnh để đối diện với chính mình mỗi tối, đủ kỷ luật để không buông lơi những điều đã hứa, và đủ sâu để thấy rõ thời gian của mình đang đi đâu.",
      reflection:
        "Đây là dự án tôi đi cùng lâu nhất, cũng là thứ buộc tôi phải sống thật và nghiêm túc với chính mình mỗi ngày. Xây một chốn riêng để tự mình bước vào mỗi tối giống như giữ một lời hứa dài hơi—chậm lại để nhìn rõ một ngày đã trôi qua thế nào, thay vì để tháng ngày trôi tuột đi mất.",
    },
    "the-ronin": {
      description:
        "Portfolio của tôi, kể bằng câu chuyện một lãng nhân lang bạt giữa mực tàu và tuyết trắng.",
      origin:
        "Phần lớn portfolio kiểu SaaS bây giờ trông chẳng khác gì một bản CV gắn thêm hiệu ứng. Sau khi vô tình đọc Vagabond và 21 điều Độc Hành Đạo của Miyamoto Musashi, tôi muốn đưa chính triết lý tiết chế và tự thân rèn giũa đó vào nơi giới thiệu bản thân—biến từng chương của trang web thành một lát cắt thật về chặng đường của mình.",
      reflection:
        "Rất đã khi được tự tay kể hành trình của mình như một câu chuyện trọn vẹn thay vì một bản CV khô khan—nơi từng dòng code không viết để phô diễn kỹ thuật, mà để giữ đúng tinh thần kỷ luật và sự tỉnh táo.",
    },
    "kim-khanh": {
      description:
        "Trang web dành riêng cho Kim Khanh, như một cuốn sổ lưu niệm: có hoa, có những nơi đã đi qua, có những niềm vui nho nhỏ mỗi ngày, nâng niu như cánh hoa ép trong trang sách.",
      origin:
        "Tôi muốn tạo ra một không gian lưu trữ mang hơi thở thực vật và chất giấy thủ công—giống một cuốn scrapbook cá nhân hơn là một trang hồ sơ rập khuôn.",
      reflection:
        "Từ đầu đến cuối mọi thứ trôi qua rất thong thả—không giống đang làm một sản phẩm, mà giống như ngồi xếp hoa ép lên trang giấy, giữ lại một buổi chiều nắng nhẹ mà không cần phải phô trương.",
      credit:
        'Mô hình 3D "Rhododendron - Azalea" của Nestaeric trên Sketchfab, giấy phép CC BY 4.0.',
    },
    "the-alchemist": {
      description:
        "Chính là cuốn sách bạn đang đọc—lấy cảm hứng từ hành trình đi tìm kho báu của Nhà Giả Kim, nhưng được viết nên từ những năm tháng tôi học cách tạo ra mọi thứ.",
      origin:
        "Nhà Giả Kim là cuốn sách theo tôi qua nhiều ngã rẽ vô định. Biến ẩn dụ luyện kim ấy thành một lò rèn sống động là cách chân thật nhất để tôi kể lại hành trình của mình.",
      reflection:
        "Làm dự án này giống như ngoái lại nhìn chính mình của những ngày đầu—vẫn tò mò, vẫn bướng bỉnh, và nhận ra kho báu chưa bao giờ nằm ở cuối con đường, mà nằm trong từng giờ từng phút tự tay rèn giũa nên mọi thứ.",
    },
  },
};

const withText = (lang: "en" | "vi"): Project[] =>
  WORKS.map((work) => ({ ...work, ...TEXT[lang][work.slug] }));

export const MOCK_PROJECTS_EN: Project[] = withText("en");
export const MOCK_PROJECTS_VI: Project[] = withText("vi");

export const MOCK_PROJECTS: Project[] = MOCK_PROJECTS_EN;

export const getMockProjects = (
  lang: string,
  _type?: ProjectTypeEnum,
  featured?: boolean
): Project[] => {
  const source = lang === "vi" ? MOCK_PROJECTS_VI : MOCK_PROJECTS_EN;
  let result = [...source];
  if (featured !== undefined) {
    result = result.filter((p) => p.featured === featured);
  }
  return result;
};

export const getMockProjectBySlug = (slug: string, lang?: string): Project => {
  const source = lang === "vi" ? MOCK_PROJECTS_VI : MOCK_PROJECTS_EN;
  const project = source.find((p) => p.slug === slug);
  if (!project) {
    throw new Error(`Project with slug '${slug}' not found.`);
  }
  return project;
};
