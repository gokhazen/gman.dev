// --- SİTE VERİLERİ (index.html'deki siteData + translations, eksiksiz) ---
window.SITE = {
    name: "Gökhan Özen",
    handle: "gman.dev",
    photo: "../files/me/vesika.png",
    github: "https://github.com/gokhazen",

    skills: [
        { icon: "fab fa-python", color: "#eab308", name: "Python", cat: "lang" },
        { icon: "fab fa-golang", color: "#22d3ee", name: "Go", cat: "lang" },
        { icon: "fab fa-js", color: "#f7df1e", name: "JavaScript", cat: "lang" },
        { icon: "fab fa-docker", color: "#3b82f6", name: "Docker", cat: "infra" },
        { icon: "fas fa-leaf", color: "#22c55e", name: "MongoDB", cat: "db" },
        { icon: "fas fa-database", color: "#60a5fa", name: "MySQL", cat: "db" },
        { icon: "fab fa-git-alt", color: "#f97316", name: "Git", cat: "tools" },
        { icon: "fab fa-linux", color: "#64748b", name: "Linux", cat: "infra" },
        { icon: "fas fa-server", color: "#fb923c", name: "Proxmox", cat: "infra" }
    ],

    education: [
        {
            school: { tr: "Osmaniye Korkut Ata Üniversitesi", en: "Osmaniye Korkut Ata University", de: "Osmaniye Korkut Ata Universität" },
            degree: { tr: "Bilgisayar Mühendisliği", en: "Computer Engineering", de: "Computertechnik" },
            date: "2025 - 2029"
        },
        {
            school: { tr: "Özel Seymen Koleji Fen Lisesi", en: "Private Seymen College Science High School", de: "Privates Seymen College Wissenschaftliches Gymnasium" },
            degree: { tr: "Fen Lisesi", en: "Science High School", de: "Wissenschaftliches Gymnasium" },
            date: "2020 - 2024"
        }
    ],

    // Orijinalde gizli. Göstermek için true yap.
    showExperience: false,
    experience: [
        {
            company: "Örnek Şirket A.Ş.",
            role: { tr: "Yazılım Stajyeri", en: "Software Intern", de: "Software-Praktikant" },
            date: "202X - 202X",
            desc: { tr: "Staj veya iş tecrübeni buraya yazabilirsin...", en: "You can write your internship/work experience here...", de: "Hier können Sie Ihre Praktikums-/Arbeitserfahrung aufschreiben..." }
        }
    ],

    projects: [
        {
            title: "Hayalet_DPI",
            core: 1,
            icon: "fas fa-ghost",
            link: "https://github.com/gokhazen/HayaletDPI",
            flow: ["App", "HayaletDPI · TCP/TLS", "DPI", "Server"],
            kind: "github",
            tags: ["Windows", "Network", "DPI Bypass"],
            desc: {
                tr: "İSS'lerin ve otoritelerin internet trafiğini tespit edip engellemek için kullandığı Derin Paket İncelemesi (DPI) teknolojisini atlatan açık kaynaklı Windows uygulaması. TCP/TLS paketlerini kernel (çekirdek) düzeyinde manipüle ederek sansürü şeffaf bir şekilde aşar.",
                en: "An open-source Windows application that circumvents Deep Packet Inspection (DPI) — the technology ISPs and governments use to block internet traffic. By manipulating TCP/TLS packet structures at the kernel level, it makes your traffic unrecognisable to censorship middleboxes.",
                de: "Eine Open-Source-Windows-Anwendung, die Deep Packet Inspection (DPI) umgeht. Durch die Manipulation von TCP/TLS-Paketstrukturen auf Kernel-Ebene macht es Ihren Datenverkehr für Zensur-Middleboxes unerkennbar und bleibt für echte Server transparent."
            }
        },
        {
            title: "EkoGökhan",
            core: 2,
            icon: "fas fa-bus",
            link: "https://gman.dev/ekogokhan",
            flow: ["Kentkart API", "Wrapper", "EkoGökhan", "User"],
            kind: "live",
            tags: ["API", "RealTime", "Web Wrapper"],
            desc: {
                tr: "Kentkart açık API'sinden elde edilen karmaşık verileri özel bir wrapper ile işleyerek son kullanıcının işine yarayacak pratik bir formata dönüştüren, şehir otobüsleri için gerçek zamanlı takip platformu.",
                en: "A real-time city bus tracking platform that processes complex raw data from the Kentkart open API through a custom wrapper, converting it into a practical format tailored for end-users.",
                de: "Eine Echtzeit-Verfolgungsplattform für Stadtbusse, die komplexe Rohdaten aus der offenen Kentkart-API über einen speziellen Wrapper verarbeitet und in ein praktisches, für Endbenutzer zugeschnittenes Format konvertiert."
            }
        },
        {
            title: "Obs_ClipStudio",
            core: 1,
            icon: "fas fa-film",
            link: "https://github.com/gokhazen/ClipStudio",
            flow: ["Clips", "PySide6 UI", "FFmpeg · NVENC", "Output"],
            kind: "github",
            tags: ["Python", "PySide6", "FFmpeg"],
            desc: {
                tr: "Yayıncılar ve içerik üreticileri için PySide6 (Qt) ve FFmpeg altyapısıyla geliştirilmiş; çoklu klip düzenleme, akıllı dosya sıkıştırma (Discord 8MB uyumlu veya özel hedef boyutlu) ve otomatik donanım hızlandırmalı (NVIDIA NVENC GPU) video kesme/düzenleme yazılımı.",
                en: "A video cutting and editing software developed for streamers and content creators, powered by PySide6 (Qt) and FFmpeg; featuring multi-clip editing, smart file compression (Discord 8MB compatible or custom target size), and automatic hardware acceleration (NVIDIA NVENC GPU).",
                de: "Eine für Streamer und Content-Creator entwickelte Videoschnitt- und Bearbeitungssoftware, basierend auf PySide6 (Qt) und FFmpeg; mit Multiclip-Bearbeitung, intelligenter Dateikomprimierung (Discord 8MB-kompatibel oder benutzerdefinierte Zielgröße) und automatischer Hardwarebeschleunigung (NVIDIA NVENC GPU)."
            }
        },
        {
            title: "Eldoria_API",
            core: 1,
            icon: "fas fa-bolt",
            link: "https://gman.dev/api",
            flow: ["Realtime data", "Express REST", "Clients"],
            kind: "live",
            tags: ["NodeJS", "Express", "REST"],
            desc: {
                tr: "Gerçek zamanlı deprem verilerinden günlük yaşamı kolaylaştıran pratik veri iletim sistemlerine kadar geniş bir yelpazede bilgi sağlayan çok yönlü bir API servisi.",
                en: "A versatile API service providing a wide range of information, from real-time earthquake data to practical data transmission systems that make daily life easier.",
                de: "Ein vielseitiger API-Dienst, der eine breite Palette von Informationen bereitstellt, von Echtzeit-Erdbebendaten bis hin zu praktischen Datenübertragungssystemen."
            }
        }
    ],

    video: { id: "OFDs0qDjW6Y", url: "https://www.youtube.com/watch?v=OFDs0qDjW6Y" },

    photos: [
        "../files/portfolio/1.jpg",
        "../files/portfolio/2.jpg",
        "../files/portfolio/3.jpg",
        "../files/portfolio/4.jpg",
        "../files/portfolio/5.jpg"
    ],

    socials: [
        { name: "GitHub", icon: "fab fa-github", url: "https://github.com/gokhazen", color: "#24292f" },
        { name: "LinkedIn", icon: "fab fa-linkedin", url: "https://www.linkedin.com/in/g%C3%B6khan-%C3%B6zen-481a993b2/", color: "#0a66c2" },
        { name: "Twitter", icon: "fab fa-x-twitter", url: "https://x.com/gokhazen", color: "#111111" },
        { name: "Discord", icon: "fab fa-discord", url: "https://api.gman.dev/links/discord", color: "#5865f2" },
        { name: "Email", icon: "fas fa-envelope", url: "mailto:contact@gman.dev", color: "#ef4444" }
    ]
};

// --- ÇEVİRİLER (orijinal metinler + demolar için birkaç küçük arayüz metni) ---
window.I18N = {
    tr: {
        nav: { home: "Ana Sayfa", about: "Hakkımda", skills: "Yetenekler", history: "Geçmiş", projects: "Projeler", media: "Medya", contact: "İletişim" },
        hero: {
            hello: "Merhaba, ben",
            role: "Backend Developer & Computer Science Student.",
            desc: "Karmaşık problemleri basit, ölçeklenebilir kodlara dönüştürüyorum.",
            btn: "Projeleri Gör"
        },
        titles: { about: "Hakkımda", skills: "Yetenekler", history: "Geçmiş", projects: "Projeler", media: "Fotoğraf & Video", contact: "İletişim" },
        history: { edu: "Eğitim", exp: "İş & Staj Deneyimi" },
        about: {
            p1: "Merhaba! Ben <strong>Gökhan Özen</strong>. Yazılım geliştirme dünyasındaki yolculuğuma yeni başlamış olmama rağmen, bu heyecan verici alana olan tutkum her geçen gün artıyor. Özellikle <strong>Backend Development</strong> ve <strong>Yapay Zeka modelleri</strong> ile ilgileniyor, sürekli yeni projeler üzerinde çalışıyorum.",
            p2: "Bu yolculukta, farklı ihtiyaçlara yönelik benzersiz çözümler üretmek için kendimi geliştirmeye adadım. <strong>API tasarımı</strong>, verimli <strong>veritabanı yapıları</strong> oluşturma ve sistemlerin sorunsuz çalışmasını sağlama konularında uzmanlaşıyorum."
        },
        proj: { github: "GitHub", live: "Canlı" },
        media: { vid_desc: "Video Düzenleme Çalışmam", watch: "İzle", photos: "Fotoğraflar" },
        contact: { desc: "Ağıma katılmak için bağlantıları kullan." },
        footer: { rights: "Tüm hakları saklıdır." },
        eng: { lang: "Diller", infra: "Altyapı", db: "Veritabanı", tools: "Araçlar", arch: "Mimari", stack: "Teknolojiler", open: "Aç", toc: "Bu sayfada", welcome: "Hoş geldin", explorer: "Gezgin", rev: "Revizyon", sheet: "Pafta", desc: "Açıklama", date: "Tarih", copy: "Kopyala", copied: "Kopyalandı" },
        doodle: { hi: "merhaba!", me: "bu benim", now: "şu an", status: "Durum: Çevrimiçi" }
    },
    en: {
        nav: { home: "Home", about: "About", skills: "Skills", history: "History", projects: "Projects", media: "Media", contact: "Contact" },
        hero: {
            hello: "Hi, I'm",
            role: "Backend Developer & Computer Science Student.",
            desc: "I turn complex problems into simple, scalable code.",
            btn: "View Projects"
        },
        titles: { about: "About Me", skills: "Skills", history: "History", projects: "Projects", media: "Photo & Video", contact: "Contact" },
        history: { edu: "Education", exp: "Experience" },
        about: {
            p1: "Hello! I'm <strong>Gökhan Özen</strong>. Although I have just started my journey in software development, my passion for this exciting field grows every day. I'm particularly interested in <strong>Backend Development</strong> and <strong>AI models</strong>, constantly working on new projects.",
            p2: "On this journey, I've dedicated myself to improving my skills to create unique solutions for different needs. I specialize in <strong>API design</strong>, creating efficient <strong>database structures</strong>, and ensuring systems run smoothly."
        },
        proj: { github: "GitHub", live: "Live" },
        media: { vid_desc: "My Video Editing Work", watch: "Watch", photos: "Photos" },
        contact: { desc: "Use the links to join my network." },
        footer: { rights: "All rights reserved." },
        eng: { lang: "Languages", infra: "Infrastructure", db: "Databases", tools: "Tooling", arch: "Architecture", stack: "Stack", open: "Open", toc: "On this page", welcome: "Welcome", explorer: "Explorer", rev: "Revision", sheet: "Sheet", desc: "Description", date: "Date", copy: "Copy", copied: "Copied" },
        doodle: { hi: "hi there!", me: "that's me", now: "now", status: "Status: Online" }
    },
    de: {
        nav: { home: "Start", about: "Über mich", skills: "Fähigkeiten", history: "Verlauf", projects: "Projekte", media: "Medien", contact: "Kontakt" },
        hero: {
            hello: "Hallo, ich bin",
            role: "Backend-Entwickler & Informatikstudent.",
            desc: "Ich verwandle komplexe Probleme in einfachen, skalierbaren Code.",
            btn: "Projekte ansehen"
        },
        titles: { about: "Über mich", skills: "Fähigkeiten", history: "Verlauf", projects: "Projekte", media: "Foto & Video", contact: "Kontakt" },
        history: { edu: "Ausbildung", exp: "Erfahrung" },
        about: {
            p1: "Hallo! Ich bin <strong>Gökhan Özen</strong>. Obwohl ich meine Reise in der Softwareentwicklung gerade erst begonnen habe, wächst meine Leidenschaft für diesen Bereich jeden Tag. Ich interessiere mich besonders für die <strong>Backend-Entwicklung</strong> und <strong>KI-Modelle</strong>.",
            p2: "Auf dieser Reise habe ich mich darauf konzentriert, einzigartige Lösungen für verschiedene Bedürfnisse zu schaffen. Ich bin spezialisiert auf <strong>API-Design</strong>, effiziente <strong>Datenbankstrukturen</strong> und reibungslose Systeme."
        },
        proj: { github: "GitHub", live: "Live" },
        media: { vid_desc: "Meine Videobearbeitungsarbeit", watch: "Ansehen", photos: "Fotos" },
        contact: { desc: "Nutzen Sie die Links, um meinem Netzwerk beizutreten." },
        footer: { rights: "Alle Rechte vorbehalten." },
        eng: { lang: "Sprachen", infra: "Infrastruktur", db: "Datenbanken", tools: "Werkzeuge", arch: "Architektur", stack: "Stack", open: "Öffnen", toc: "Auf dieser Seite", welcome: "Willkommen", explorer: "Explorer", rev: "Revision", sheet: "Blatt", desc: "Beschreibung", date: "Datum", copy: "Kopieren", copied: "Kopiert" },
        doodle: { hi: "hallo!", me: "das bin ich", now: "jetzt", status: "Status: Online" }
    }
};
