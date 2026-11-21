// Amphoreus Universe — Default Celestial Datasets & Offline Fallback

export const DEFAULT_SERVER_PROFILE = {
  name: "Amphoreus Universe",
  tagline: "Celestial Realm of the Stargazers & Mythic Architects",
  est: "Juni 2026",
  theme: "Fantasy Galaxy",
  lore: "Terbentuk di batas terluar konstelasi primordial pada Juni 2026, Amphoreus Universe adalah suaka kosmik bagi para penjelajah, gamer, dan pencipta cerita. Di bawah naungan kubah galaksi abadi, setiap jiwa memiliki orbit, dan setiap bintang menyimpan legenda tak terhingga.",
  discordInviteUrl: "https://discord.gg/amphoreus",
  heroImageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80",
  astrolabeCoordinate: "RA 18h 36m 56s | Dec +38° 47′ 01″ (Sector Amphoreus-Prime)",
  totalRealms: 4,
  guildStatus: "Aura Stabil // Cosmos Active"
};

export const DEFAULT_STAFF = [
  {
    id: "staff-1",
    name: "Astraeus Rex",
    tier: "Primordial",
    tierOrder: 1,
    roleTitle: "Supreme Sovereign of the Void",
    responsibility: "Role tertinggi. Memegang mandat penciptaan semesta, keseimbangan aturan mutlak, dan master architect infrastruktur server.",
    bio: "Menjaga poros universal Amphoreus sejak dentuman pertama Juni 2026. Berdiri di antara keheningan bintang dan orkestrasi masa depan.",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    discordTag: "Astraeus#0001",
    hasGodRole: true,
    sigil: "✦"
  },
  {
    id: "staff-2",
    name: "Hyperion Valen",
    tier: "Titan",
    subRole: "Event Master & Catalyst",
    tierOrder: 2,
    roleTitle: "Grand Maestro of Astral Festivities",
    responsibility: "Pengerak sekaligus perancang utama event, turnamen game, festival kosmik, dan agenda komunal server.",
    bio: "Menyalakan api kompetisi dan kehangatan malam perayaan di seantero Amphoreus Universe.",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    discordTag: "Hyperion#1208",
    hasGodRole: true,
    sigil: "⚝"
  },
  {
    id: "staff-3",
    name: "Themis Kaelen",
    tier: "Olympus",
    subRole: "Guardian & Security",
    tierOrder: 3,
    roleTitle: "Sentinel of Cosmic Equilibrium & Justice",
    responsibility: "Penegak keamanan dan keadilan server terkait rules. Memastikan ruang aman, bebas toksisitas, dan berkeadilan tinggi.",
    bio: "Pedang keadilan yang dingin nan adil. Tak satupun anomali atau pelanggaran aturan luput dari tatapan kosmisnya.",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
    discordTag: "Themis#9901",
    hasGodRole: true,
    sigil: "⚖"
  },
  {
    id: "staff-4",
    name: "Hermes Selene",
    tier: "Demigod",
    tierOrder: 3,
    roleTitle: "Celestial Herald & Courier of Prophecy",
    responsibility: "Jembatan informasi tentang peringatan, jadwal event yang akan datang, pengumuman darurat, dan panduan warga baru.",
    bio: "Menghubungkan ruang antara para dewa penguasa dan pengembara biasa dengan pesan yang jernih dan tepat waktu.",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
    discordTag: "Selene#7721",
    hasGodRole: false,
    sigil: "🜚"
  }
];

export const DEFAULT_DISCORD_METRICS = {
  totalMembers: 1482,
  activeMembers: 412,
  totalBots: 14,
  activeBots: 9,
  staffCount: 18,
  serverName: "Amphoreus Universe Official",
  serverId: "1563855771563991050",
  lastUpdated: new Date().toISOString(),
  channels: [
    { id: "123456789012345678", name: "✦-pengumuman-semesta", type: "announcement", isSpecial: true },
    { id: "123456789012345679", name: "🔒-sanctum-primordial", type: "admin_private", isSpecial: true },
    { id: "123456789012345680", name: "🌌-ruang-bintang-umum", type: "text", isSpecial: false },
    { id: "123456789012345681", name: "🚪-gerbang-masuk-welcome", type: "welcome", isSpecial: true },
    { id: "123456789012345682", name: "⚔-arena-turnamen", type: "text", isSpecial: false },
    { id: "123456789012345683", name: "📡-relay-transmisi", type: "relay", isSpecial: false }
  ],
  roles: [
    { id: "r1", name: "GOD / Primordial Council", memberCount: 18, color: "#cfa853" },
    { id: "r2", name: "Titan", memberCount: 12, color: "#f87171" },
    { id: "r3", name: "Olympus (Guardian)", memberCount: 10, color: "#38bdf8" },
    { id: "r4", name: "Demigod", memberCount: 24, color: "#a855f7" },
    { id: "r5", name: "Astral Wanderer", memberCount: 1428, color: "#94a3b8" }
  ]
};

export const DEFAULT_EVENTS = [
  {
    id: "evt-1",
    title: "Amphoreus Celestial Gala 2026",
    tagline: "Malam Perayaan Supernova & Penobatan Pangkat Baru",
    date: "2026-06-20",
    time: "20:00 WIB",
    location: "Voice Channel: Amfiteater Primordial & Live Discord Stage",
    description: "Perayaan pendirian resmi Amphoreus Universe. Menampilkan orkestra musik ambient, pembagian lencana Astral Founder, dan showcase proyek komunitas.",
    imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
    isCarousel: true,
    status: "Upcoming",
    featuredBadge: "Grand Galactic Event"
  },
  {
    id: "evt-2",
    title: "Astral Skyblock Conquest: Void Citadel",
    tagline: "Turnamen Survival Minecraft Antar Konstelasi",
    date: "2026-07-04",
    time: "19:30 WIB",
    location: "Server Minecraft: mc.amphoreus.universe",
    description: "Pertempuran 4 fraksi di atas pulau melayang gravitasi nol. Pertahankan Beacon Primordial dari serbuan Void Leviathan dan rebut hadiah exclusive rank.",
    imageUrl: "https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1200&q=80",
    isCarousel: true,
    status: "Registration Open",
    featuredBadge: "Minecraft League"
  },
  {
    id: "evt-3",
    title: "Honkai: Star Rail Astral Expedition Meetup",
    tagline: "Simulated Universe Speedrun & Lore Breakdown",
    date: "2026-07-18",
    time: "20:30 WIB",
    location: "Stage: Planet Amphoreus Terminal",
    description: "Diskusi mendalam mengenai lore Aeon dan rute Simulated Universe Gold & Gears bersama para Navigator teruji.",
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80",
    isCarousel: true,
    status: "Upcoming",
    featuredBadge: "Star Rail Hub"
  },
  {
    id: "evt-4",
    title: "Genshin Abyss Sovereign Relay",
    tagline: "Tantangan Spiral Abyss Duo Blind Draft",
    date: "2026-08-01",
    time: "20:00 WIB",
    location: "Voice Channel: Arena Teyvat",
    description: "Uji ketangkasan kombo elemental dengan aturan unik draft acak yang dikuratori langsung oleh Demigod Herald.",
    imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80",
    isCarousel: false,
    status: "Scheduled",
    featuredBadge: "Genshin Championship"
  }
];

export const DEFAULT_AGENDA = [
  {
    id: "agd-1",
    day: "Setiap Senin",
    title: "Starlight Transmission & Weekly Briefing",
    time: "20:00 WIB",
    host: "Demigod Herald",
    sector: "✦-pengumuman-semesta",
    description: "Rangkuman kabar sepekan, update server bot, jadwal open realm, dan pengenalan anggota baru."
  },
  {
    id: "agd-2",
    day: "Setiap Rabu",
    title: "Minecraft Realm Night & Build Showcase",
    time: "20:30 WIB",
    host: "Titan Eventmaster",
    sector: "mc.amphoreus.universe",
    description: "Sesi pembangunan megaprojekt citadel dan mini-games parkour astral."
  },
  {
    id: "agd-3",
    day: "Setiap Jumat Malam",
    title: "Cosmic Hangout & Game Night",
    time: "21:00 WIB",
    host: "Dewan Primordial & Titan",
    sector: "🪐-stellar-lounge",
    description: "Bermain bersama Gartic, Among Us, Lethal Company, atau bersantai di lounge suara."
  },
  {
    id: "agd-4",
    day: "Setiap Minggu",
    title: "Sunday Astronomy & Lore Podcast",
    time: "19:45 WIB",
    host: "Astraeus Rex & Guest",
    sector: "Amfiteater Primordial",
    description: "Diskusi bebas tentang sains galaksi, filosofi fantasy sci-fi, dan masa depan komunitas."
  }
];

export const DEFAULT_GALLERY = [
  {
    id: "gal-1",
    title: "Observatorium Mahkota Primordial",
    author: "Astraeus Rex",
    category: "Architecture",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    description: "Visualisasi render benteng komando utama Amphoreus di orbit geosinkron."
  },
  {
    id: "gal-2",
    title: "Nebula Orion dari Sektor Amphoreus",
    author: "Selene Herald",
    category: "Deep Space",
    imageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80",
    description: "Tangkapan teleskopik debu bintang yang melatari server Discord Amphoreus."
  },
  {
    id: "gal-3",
    title: "Citadel Void di Minecraft Realm",
    author: "Valen Builder",
    category: "Community Craft",
    imageUrl: "https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1200&q=80",
    description: "Hasil karya gotong royong 30 anggota dalam perayaan pembukaan server survival."
  },
  {
    id: "gal-4",
    title: "Kubah Konstelasi Aurora",
    author: "Themis Kaelen",
    category: "Astral Art",
    imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
    description: "Ilustrasi cahaya pelindung di atas Sanctum Keamanan Amphoreus."
  }
];

export const DEFAULT_GAMES = [
  {
    id: "minecraft",
    name: "Minecraft: Amphoreus Realm",
    genre: "Astral Skyblock & Mythic Survival",
    version: "1.21.x Java & Bedrock Support",
    serverIp: "mc.amphoreus.universe",
    status: "ONLINE",
    activePlayers: 46,
    maxPlayers: 150,
    bannerUrl: "https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=1200&q=80",
    description: "Server survival bertema luar angkasa dengan sistem gravitasi khusus, custom enchantments berdaya magis konstelasi, dan arena pertempuran antar fraksi.",
    features: ["Custom Void Biomes", "Economy & Trade Hub", "Guild Citadel War", "Zero-Lag High Tickrate"]
  },
  {
    id: "star-rail",
    name: "Honkai: Star Rail Guild",
    genre: "Space Fantasy RPG",
    version: "Live Patch",
    serverIp: "Asia Server (UID Guild: 8092104)",
    status: "ACTIVE FLEET",
    activePlayers: 89,
    maxPlayers: 200,
    bannerUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80",
    description: "Divisi penjelajah Astral Express Amphoreus. Tempat berbagi strategi Memory of Chaos, teori lore dunia Amphoreus, dan pinjaman unit support bereliks dewa.",
    features: ["Memory of Chaos Guides", "Lore Theorycrafting", "E6 Support Roster", "Live Gacha Watch Party"]
  },
  {
    id: "genshin",
    name: "Genshin Impact",
    genre: "Open World Adventure",
    version: "Live Patch",
    serverIp: "Asia Server (Amphoreus Fleet)",
    status: "ACTIVE GUILD",
    activePlayers: 104,
    maxPlayers: 300,
    bannerUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80",
    description: "Komunitas petualang Teyvat di bawah bimbingan dewa-dewi Amphoreus. Bantuan farming bos mingguan, eksplorasi 100%, dan turnamen TCG Genius Invokation.",
    features: ["Spiral Abyss Help Desk", "Full Map Co-op Route", "Genius Invokation League", "Artifact Optimizer Clinic"]
  },
  {
    id: "valorant",
    name: "Valorant",
    genre: "Tactical Hero Shooter",
    version: "Competitive Season",
    serverIp: "Asia Pacific (Singapore / Jakarta)",
    status: "ACTIVE SQUADRON",
    bannerUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    description: "Divisi taktis skena kompetitif Amphoreus. Scrim mingguan, turnamen internal, info patch agent, dan party ranked.",
    features: ["Custom Scrims", "Aim Coaching", "5-Stack Ranked", "Official Patch Notes"]
  },
  {
    id: "wuthering-waves",
    name: "Wuthering Waves",
    genre: "Open-World Action RPG",
    version: "Latest Patch",
    serverIp: "SEA / Asia Server",
    status: "ACTIVE ROVER FLEET",
    bannerUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    description: "Divisi Rover Solaris-3 Amphoreus Universe. Berita resmi Kuro Games, panduan Echo build, Tower of Adversity, dan mabar Co-op.",
    features: ["Echo Optimizer", "Tower of Adversity", "Co-op Boss Farm", "Official News Feed"]
  },
  {
    id: "mobile-legends",
    name: "Mobile Legends: Bang Bang",
    genre: "5v5 Competitive MOBA",
    version: "Latest Season",
    serverIp: "Indonesia / SEA Server",
    status: "ACTIVE SQUAD",
    bannerUrl: "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=1200&q=80",
    description: "Skuad Land of Dawn Amphoreus Universe. Push rank bareng, turnamen mabar komunitas, info patch hero, dan event skin resmi.",
    features: ["5-Man Push Rank", "Custom Tournament", "Meta Draft Guide", "Official Patch News"]
  },
  {
    id: "honor-of-kings",
    name: "Honor of Kings",
    genre: "5v5 Strategic MOBA",
    version: "Global Live Season",
    serverIp: "Global / Indonesia Server",
    status: "ACTIVE DIVISION",
    bannerUrl: "https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?auto=format&fit=crop&w=1200&q=80",
    description: "Divisi Honor of Kings Amphoreus Universe. Party ranked Grandmaster, pembahasan build & arcana, serta pengumuman resmi event & hero baru.",
    features: ["Ranked Party", "Arcana & Build Tips", "Community Scrim", "Official Updates"]
  },
  {
    id: "arknights-endfield",
    name: "Arknights: Endfield",
    genre: "3D Real-Time Tactical RPG",
    version: "Official Updates",
    serverIp: "Global / Asia Server",
    status: "ACTIVE ENDMINISTRATORS",
    bannerUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    description: "Komando Endministrator Talos-II Amphoreus Universe. Pembaruan resmi Hypergryph/Gryphline, strategi base AIC factory, dan teori lore.",
    features: ["Official Dev Notes", "Factory & AIC Guide", "Operator Builds", "Lore Discussion"]
  },
  {
    id: "zenless-zone-zero",
    name: "Zenless Zone Zero",
    genre: "Urban Fantasy Action RPG",
    version: "Latest Patch",
    serverIp: "Asia Server",
    status: "ACTIVE PROXIES",
    bannerUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
    description: "Jaringan Proxy New Eridu Amphoreus Universe. Info resmi Hollow Zero, Shiyu Defense, panduan Drive Disc Agent, dan kode redeem terbaru.",
    features: ["Shiyu Defense Guides", "Agent & W-Engine Build", "Hollow Zero", "Official News Feed"]
  }
];

export const DEFAULT_NEWS = [
  {
    id: "news-1",
    title: "Sistem Sinkronisasi Bot Discord v2.0 Telah Mengorbit!",
    tag: "DISCORD BOT SYNC",
    date: "2026-06-12",
    author: "Astraeus Rex (Primordial)",
    excerpt: "Seluruh metrik anggota, bot, serta promosi pangkat kini terhubung secara instan dan realtime antara bot Discord Amphoreus dan portal website ini.",
    content: "Melalui protokol Firestore terdesentralisasi, bot Discord kami dapat melaporkan jumlah anggota, bot aktif, kanal khusus, serta menayangkan broadcast pengumuman secara dua arah antara admin dashboard dan server Discord.",
    syncedFromDiscord: false,
    isCarousel: true,
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80"
  },
  {
    id: "news-2",
    title: "Maklumat Pendirian dan Tata Tertib Semesta Amphoreus",
    tag: "RULES & CODEX",
    date: "2026-06-01",
    author: "Themis Kaelen (Olympus Guardian)",
    excerpt: "Pelajari 7 asas keadilan kosmik yang menjamin kenyamanan seluruh pengembara di server Discord dan in-game realm.",
    content: "Sebagai penegak hukum dan keadilan, Olympus Guardians merilis piagam etika komunikasi, anti-spam, toleransi keberagaman, dan prosedur banding jika terjadi sengketa.",
    syncedFromDiscord: true,
    isCarousel: true,
    imageUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80"
  }
];

export const DEFAULT_BOT_SETTINGS = {
  botName: "Amphoreus Sentinel Bot",
  botStatus: "online",
  clientId: "1563855771563991050",
  welcomeEnabled: true,
  goodbyeEnabled: true,
  welcomeBotEnabled: false,
  goodbyeBotEnabled: false,
  welcomeChannelId: "123456789012345681",
  goodbyeChannelId: "",
  welcomeMessage: "Selamat datang di Amphoreus Universe, {user}! Semoga cahaya galaksi membimbing perjalananmu.",
  welcomeCardStyle: "celestial_astral",
  adminAnnouncementChannel: "123456789012345679",
  announcementChannels: ["123456789012345678"],
  autoGreetNewMembers: true,
  scheduledMessages: [
    {
      id: "sch-1",
      title: "Peringatan Absensi Galaksi & Mini-Games Malam",
      channelId: "123456789012345680",
      time: "20:00 WIB",
      frequency: "Daily",
      content: "✦ Jangan lupa berkumpul di Voice Channel nanti malam pukul 20:30 WIB untuk sesi santai bersama komunitas!",
      enabled: true
    }
  ],
  relays: [
    {
      id: "rel-1",
      name: "Pengumuman ke Sektor Satelit",
      fromChannelId: "123456789012345678",
      toChannelId: "123456789012345683",
      prefix: "[PENGUMUMAN DITERUSKAN]",
      enabled: true
    }
  ],
  promotionsLog: [
    {
      id: "prm-1",
      memberName: "Celestia_Wanderer",
      memberId: "982374921",
      oldRole: "Astral Wanderer",
      newRole: "Demigod",
      promotedBy: "Astraeus Rex",
      date: "2026-06-10",
      note: "Kontribusi luar biasa dalam manajemen dokumentasi dan panduan member baru."
    }
  ]
};
