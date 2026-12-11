export const translations = {
  en: {
    nav: {
      chronicles: "Chronicles",
      path: "Path",
      craftings: "Craftings",
    },
    hero: {
      role: "Creative Developer",
      tagline: "This is a record of how I learned to make things.",
    },
    chronicles: {
      transmutation: {
        text1:
          '"In the alchemical dance of existence, nothing new can be born until the old is surrendered."',
        text2:
          '"The forge of creation always demands the flame of trial. Yesterday’s failures are but kindling to temper an unwavering will."',
        text3: '"And from the abyss of the crucible, we emerge into light.',
        text3Highlight: 'Mind tempered like steel, and spirit crystallized into gold."',
        footer: '"We begin again. With Gold in the marrow."',
      },
      techGrimoire: {
        title: "Tech Grimoire",
        subtitle: "The Source of Knowledge",
        desc: '"The Grimoire holds what the fire has forged: knowledge transmuted into power."',
        manuscripts: [
          "The Law of Equivalent Exchange: To create, one must provide focus, time, and a piece of the soul.",
          "The Syntax of Stars: When logic aligns with cosmic order, the code begins to breathe.",
          "The Digital Alchemist: We do not merely write commands; we manifest will into existing reality.",
          "The Crucible of Failure: Each bug is a cinder, purged to reveal the gold of insight.",
        ],
      },
      alchemist: {
        title: "The Alchemist",
        subtitle: "The Art of Forging the Creator",
        desc: "Where lines of code become poetry, and logic dances with imagination to crystallize abstract thoughts into existing reality. I give form to the illusory, and in the process, forge a resilient self that stands firm against all fluctuations. Every creation is a testament to the transmutation of fragments into an enduring structure.",
        journal: {
          nigredo: {
            title: "Nigredo: The Void",
            desc: "An aimless silence—no goal, no destination. Days slipped by quietly, dim and without any clear shape. All of it back then was just a still void, waiting for a single spark to begin.",
            initial: "N",
          },
          albedo: {
            title: "Albedo: Purification",
            desc: "Everything changed the moment my hands typed the first lines of code. There were nights sitting alone before the screen, wrestling with a logic problem until I lost all track of time. No need for anyone to watch—just the steady rhythm of the keyboard and a mind growing clearer day by day.",
            initial: "A",
          },
          citrinitas: {
            title: "Citrinitas: Awakening",
            desc: "No longer swept up by outside labels, I knew for sure what I needed to do. Writing code or learning a new architecture was no longer a pressure, but the pure joy of turning abstract ideas into something tangible with my own hands.",
            initial: "C",
          },
          rubedo: {
            title: "Rubedo: Realization",
            desc: "Things have gradually fallen into place. The rush of the early days gives way to a slower, surer pace. The journey goes on, and what stands here today is only the beginning.",
            initial: "R",
          },
        },
      },
      craftings: {
        title: "The Craftings",
        desc: "A curated archive of digital craft, waiting to be explored.",
        visitSite: "Visit the site →",
      },
      journey: {
        quote:
          "“And, when you want something, all the universe conspires in helping you to achieve it.”",
        author: "— Paulo Coelho, The Alchemist",
        maktub: "Maktub.",
        narrative1: '"There is a language beyond words..."',
        narrative2: '"It speaks of the courage to follow one\'s own Personal Legend."',
        narrative3: '"Until the hands build what the heart has always known."',
      },
    },
    colophon: {
      rights: "All rights reserved.",
      write: "Write to me",
    },
    craftingsPage: {
      title: "The Craftings",
      visit: "Visit",
      source: "Source",
      states: { Completed: "Completed", "In Progress": "In progress" },
      back: "All craftings",
      next: "Next",
      notFound: "This work could not be found.",
      labels: {
        year: "Year",
        discipline: "Discipline",
        state: "State",
        materials: "Materials",
        origin: "Why I made this",
        reflection: "Reflections",
      },
    },
    pathPage: {
      title: "The Path",
      subtitle: "From foundational blueprints to founding an independent practice.",
      cta: "Explore the Craftings →",
      milestones: [
        {
          numeral: "I",
          period: "2020 — 2024",
          company: "HUIT",
          fullCompany: "HUIT (HCMC University of Industry and Trade)",
          role: "Information Systems Student",
          summary:
            "Studied Information Technology with a specialization in Information Systems. Developed foundational software engineering instincts, learning to map complex real-world business flows into clean technical blueprints.",
          achievements: [
            "Mastered core object-oriented software engineering foundations across C#, Java, and Web standard (HTML/CSS/JS) paradigms",
            "Designed advanced data architectures utilizing relational databases (Microsoft SQL) and modern NoSQL models (MongoDB, Neo4j Graph DB)",
            "Acquired business analysis (BA) mastery, mapping enterprise workflows and system flows into comprehensive UML schemas",
          ],
          materials: ["C#", "Java", "MSSQL", "MongoDB", "Neo4j", "System Analysis"],
        },
        {
          numeral: "II",
          period: "2024 — 2025",
          company: "CyberSkill",
          fullCompany: "CyberSkill JSC (CyberSkill Joint Stock Company)",
          role: "Fullstack Developer",
          summary:
            "Began as a Frontend Developer Intern, rapidly advancing to a Fullstack Developer. Engineered high-impact client interfaces and optimized robust data architectures across multiple active production projects.",
          achievements: [
            "Engineered 'Colvemat' hybrid mobile platform utilizing Ionic and Angular for seamless cross-platform performance",
            "Designed and engineered the backend for 'NextPro' e-commerce solution, leveraging Django to drive flexible and scalable product structures",
            "Built 'DPD' (Day Past Due) financial tracking backend using NestJS and GraphQL for rapid, highly-efficient data querying",
          ],
          materials: ["Ionic", "Angular", "NestJS", "GraphQL", "Django"],
        },
        {
          numeral: "III",
          period: "2025 — PRESENT",
          company: "8eyond Infinite",
          fullCompany: "8eyond Infinite",
          role: "Founder",
          summary:
            "Independent technical practice focused on high-discipline software engineering. Exploring modern architecture paradigms, building production-grade fullstack ecosystems, and crafting high-performance developer tooling.",
          achievements: [
            "Architecting production-grade, multi-stack core ecosystems (Go, NestJS, Next.js, Angular)",
            "Refining complex distributed systems with Clean Architecture, DDD, and Event-Driven patterns",
            "Engineering advanced starter templates and CLI tools designed for scalability and long-term maintainability",
          ],
          disciplines: [
            {
              id: "prima-materia",
              symbol: "I",
              title: "Prima Materia",
              subtitle: "Foundations & Core Platforms",
              items: [
                "Go",
                "TypeScript",
                "JavaScript",
                "NestJS",
                "Next.js",
                "Angular",
                "React Native",
                "Turborepo",
              ],
            },
            {
              id: "mercurius",
              symbol: "II",
              title: "Mercurius",
              subtitle: "Fluid WebGL & Motion",
              items: ["Three.js", "OGL", "Canvas", "8eyond UI"],
            },
            {
              id: "ignis",
              symbol: "III",
              title: "Ignis",
              subtitle: "The Crucible & Tooling",
              items: ["Docker", "K8s", "Grafana", "Prometheus", "Advanced Starters", "8eyond CLI"],
            },
            {
              id: "magnum-opus",
              symbol: "IV",
              title: "Magnum Opus",
              subtitle: "System Architecture",
              items: ["Clean Architecture", "Domain-Driven Design", "Event-Driven Architecture"],
            },
          ],
        },
      ],
    },
    common: {
      loading: "Communing with the Ether...",
      error: "Failed to commune with the archives.",
      back: "Return to Source",
    },
  },
  vi: {
    nav: {
      chronicles: "Biên Niên Sử",
      path: "Hành Trình",
      craftings: "Chế Tác",
    },
    hero: {
      role: "Creative Developer",
      tagline: "Đây là ghi chép về cách tôi học tạo ra mọi thứ.",
    },
    chronicles: {
      transmutation: {
        text1:
          '"Trong điệu vũ giả kim của sự tồn tại, cái mới không thể thành hình cho đến khi cái cũ được buông bỏ."',
        text2:
          '"Lò rèn của sự sáng tạo luôn đòi hỏi ngọn lửa thử thách. Những vấp ngã ngày hôm qua là mồi lửa để thanh lọc nên một ý chí kiên định."',
        text3: '"Từ đáy vực của sự tôi luyện, bước ra ánh sáng.',
        text3Highlight: 'Tâm trí sắc bén như thép, và linh hồn kết tinh thành vàng ròng."',
        footer: '"Chúng ta bắt đầu lại. Với vàng ròng trong cốt tủy."',
      },
      techGrimoire: {
        title: "Cổ Thư",
        subtitle: "Nguồn Gốc Của Tri Thức",
        desc: '"Cổ Thư lưu giữ những gì ngọn lửa đã tôi luyện: tri thức được chuyển hóa thành sức mạnh."',
        manuscripts: [
          "Luật Trao Đổi Đồng Giá: Để kiến tạo, ta phải trả giá bằng sự tập trung, thời gian và một phần linh hồn.",
          "Cú Pháp Của Những Vì Sao: Khi logic hòa quyện cùng trật tự vũ trụ, mã nguồn sẽ tự sinh ra hơi thở.",
          "Nhà Giả Kim Mật Mã: Chúng ta không chỉ viết mệnh lệnh; chúng ta đang hiển lộ ý chí thành thực tại.",
          "Lò Luyện Của Thất Bại: Mỗi lỗi lầm là một mồi lửa, được thanh tẩy để lộ ra vàng ròng của sự thấu thị.",
        ],
      },
      alchemist: {
        title: "Nhà Giả Kim",
        desc: "Nơi dòng mã trở thành thơ ca, khơi nguồn cho logic khiêu vũ cùng trí tưởng tượng để kết tinh những ý niệm thành thực tại hiện hữu. Tôi ban hình hài cho những gì vốn là hư ảo, và qua đó, tôi luyện nên một bản thể vững chãi trước mọi biến động. Mỗi tạo vật ra đời là một minh chứng cho sự chuyển hóa những vụn vỡ thành một cấu trúc trường tồn.",
        journal: {
          nigredo: {
            title: "Nigredo: Hư Vô",
            desc: "Một khoảng lặng vô định — không mục tiêu, không điểm đến. Ngày tháng cứ thế trôi qua trong lặng lẽ, mờ nhạt và chưa có lấy hình hài rõ ràng. Tất cả khi ấy chỉ là khoảng trống tĩnh mịch, chờ đợi điểm chạm để bắt đầu.",
            initial: "N",
          },
          albedo: {
            title: "Albedo: Thanh Tẩy",
            desc: "Mọi thứ đã đổi khác từ khoảnh khắc đôi tay gõ những dòng code đầu tiên. Có những đêm ngồi một mình trước màn hình, loay hoay gỡ một bài toán logic đến mức quên cả thời gian. Không cần ai chứng kiến, chỉ có tiếng bàn phím gõ đều và cảm giác tâm trí ngày một sáng tỏ.",
            initial: "A",
          },
          citrinitas: {
            title: "Citrinitas: Thức Tỉnh",
            desc: "Không còn bị cuốn theo những danh xưng bên ngoài, tôi biết chắc điều mình cần làm là gì. Viết code hay học một kiến trúc mới không còn là áp lực, mà trở thành niềm vui thuần khiết khi tự tay biến những ý tưởng trừu tượng thành thứ hữu hình.",
            initial: "C",
          },
          rubedo: {
            title: "Rubedo: Hiện Thực",
            desc: "Mọi thứ đã dần đi vào quỹ đạo. Thay cho sự vội vã thuở đầu là nhịp đi chậm rãi và chắc chắn hơn. Hành trình vẫn đang tiếp diễn, và những gì làm được hôm nay mới chỉ là điểm khởi đầu.",
            initial: "R",
          },
        },
      },
      craftings: {
        title: "Chế Tác",
        desc: "Tuyển tập những tạo tác kỹ thuật số, sẵn sàng để được chiêm ngưỡng.",
        visitSite: "Xem trang →",
      },
      journey: {
        quote:
          "“Và khi bạn thực sự khao khát một điều gì đó, cả vũ trụ sẽ hợp sức lại để giúp bạn đạt được nó.”",
        author: "— Paulo Coelho, Nhà Giả Kim",
        maktub: "Maktub.",
        narrative1: '"Có một ngôn ngữ vượt xa ngoài lời nói..."',
        narrative2: '"Nó nói về lòng can đảm để theo đuổi Vận Mệnh của chính mình."',
        narrative3: '"Cho đến khi bàn tay xây dựng nên những gì trái tim hằng thấu hiểu."',
      },
    },
    colophon: {
      rights: "Bảo lưu mọi quyền.",
      write: "Viết cho tôi",
    },
    craftingsPage: {
      title: "Chế Tác",
      visit: "Xem",
      source: "Mã nguồn",
      states: { Completed: "Đã hoàn thành", "In Progress": "Đang thực hiện" },
      back: "Tất cả tác phẩm",
      next: "Tiếp theo",
      notFound: "Không tìm thấy tác phẩm này.",
      labels: {
        year: "Năm",
        discipline: "Lĩnh vực",
        state: "Trạng thái",
        materials: "Chất liệu",
        origin: "Vì sao tôi làm",
        reflection: "Cảm nhận",
      },
    },
    pathPage: {
      title: "Hành Trình",
      subtitle: "Từ những bản thiết kế nền tảng đến con đường tự xây dựng hệ sinh thái riêng.",
      cta: "Xem các tác phẩm →",
      milestones: [
        {
          numeral: "I",
          period: "2020 — 2024",
          company: "HUIT",
          fullCompany: "HUIT (Trường Đại học Công Thương TP.HCM)",
          role: "Sinh viên Hệ thống Thông tin",
          summary:
            "Theo học Công nghệ Thông tin chuyên ngành Hệ thống Thông tin. Hình thành tư duy kỹ thuật phần mềm nền tảng, học cách chuyển hóa các luồng nghiệp vụ phức tạp ngoài đời thực thành bản thiết kế hệ thống rõ ràng.",
          achievements: [
            "Nắm vững nền tảng lập trình hướng đối tượng với C#, Java và các chuẩn Web (HTML/CSS/JS)",
            "Thiết kế kiến trúc dữ liệu trên cả cơ sở dữ liệu quan hệ (Microsoft SQL) lẫn NoSQL hiện đại (MongoDB, Neo4j Graph DB)",
            "Rèn kỹ năng phân tích nghiệp vụ (BA), mô hình hóa quy trình doanh nghiệp và luồng hệ thống bằng sơ đồ UML",
          ],
          materials: ["C#", "Java", "MSSQL", "MongoDB", "Neo4j", "System Analysis"],
        },
        {
          numeral: "II",
          period: "2024 — 2025",
          company: "CyberSkill",
          fullCompany: "CyberSkill JSC (Công ty Cổ phần CyberSkill)",
          role: "Fullstack Developer",
          summary:
            "Bắt đầu từ vị trí Frontend Developer Intern và nhanh chóng đảm nhận vai trò Fullstack Developer. Xây dựng giao diện người dùng hiệu năng cao và tối ưu kiến trúc dữ liệu trên nhiều dự án production.",
          achievements: [
            "Phát triển nền tảng di động đa nền tảng 'Colvemat' bằng Ionic và Angular",
            "Thiết kế và xây dựng backend cho hệ thống thương mại điện tử 'NextPro' trên nền tảng Django",
            "Xây dựng backend theo dõi tài chính 'DPD' (Day Past Due) với NestJS và GraphQL cho truy vấn dữ liệu tốc độ cao",
          ],
          materials: ["Ionic", "Angular", "NestJS", "GraphQL", "Django"],
        },
        {
          numeral: "III",
          period: "2025 — HIỆN TẠI",
          company: "8eyond Infinite",
          fullCompany: "8eyond Infinite",
          role: "Founder",
          summary:
            "Thực hành kỹ thuật độc lập hướng tới kỷ luật phần mềm cao. Nghiên cứu các mô hình kiến trúc hiện đại, xây dựng hệ sinh thái fullstack chuẩn production và phát triển bộ công cụ cho lập trình viên.",
          achievements: [
            "Kiến trúc các hệ sinh thái lõi đa công nghệ chuẩn production (Go, NestJS, Next.js, Angular)",
            "Tinh chỉnh các hệ thống phân tán phức tạp với Clean Architecture, DDD và Event-Driven",
            "Xây dựng các bộ starter nâng cao và công cụ CLI tối ưu cho khả năng mở rộng và bảo trì dài hạn",
          ],
          disciplines: [
            {
              id: "prima-materia",
              symbol: "I",
              title: "Prima Materia",
              subtitle: "Nền Tảng & Hệ Sinh Thái Lõi",
              items: [
                "Go",
                "TypeScript",
                "JavaScript",
                "NestJS",
                "Next.js",
                "Angular",
                "React Native",
                "Turborepo",
              ],
            },
            {
              id: "mercurius",
              symbol: "II",
              title: "Mercurius",
              subtitle: "WebGL & Chuyển Động",
              items: ["Three.js", "OGL", "Canvas", "8eyond UI"],
            },
            {
              id: "ignis",
              symbol: "III",
              title: "Ignis",
              subtitle: "Hạ Tầng & Công Cụ Rèn",
              items: ["Docker", "K8s", "Grafana", "Prometheus", "Advanced Starters", "8eyond CLI"],
            },
            {
              id: "magnum-opus",
              symbol: "IV",
              title: "Magnum Opus",
              subtitle: "Kiến Trúc Hệ Thống",
              items: ["Clean Architecture", "Domain-Driven Design", "Event-Driven Architecture"],
            },
          ],
        },
      ],
    },
    common: {
      loading: "Đang kết nối với Ether...",
      error: "Không thể truy cập vào kho lưu trữ.",
      back: "Quay lại Nguồn",
    },
  },
} as const;

export type TranslationKey = keyof typeof translations.en;
