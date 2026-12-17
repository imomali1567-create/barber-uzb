export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
];

export function getBarberPhoto(barber) {
  if (barber?.photo) return barber.photo;
  const id = barber?.id || 'b1';
  return `/barbers/${id}.jpg`;
}

export const INITIAL_BARBERS = [
  {
    id: 'b1',
    name: 'Sardorbek Alimov',
    initials: 'SA',
    photo: '/barbers/b1.jpg',
    experienceYears: 11,
    rating: 4.98,
    phone: '+998 90 311 22 01',
    role: {
      uz: 'Bosh Barber & Fade Eksperti',
      ru: 'Главный Барбер & Эксперт Fade',
      en: 'Head Barber & Fade Specialist',
    },
    specialty: {
      uz: 'Textured French Crop, Skin Fade, Royal Shave',
      ru: 'Textured French Crop, Skin Fade, Королевское бритьё',
      en: 'Textured French Crop, Skin Fade, Royal Shave',
    },
    bio: {
      uz: 'London va Istanbul akademiyalarida malaka oshirgan. 2026-yilgi teksturali fade yo‘nalishida 3000+ mijozga xizmat ko‘rsatgan.',
      ru: 'Проходил стажировку в академиях Лондона и Стамбула. Более 3000 довольных клиентов в технике текстурного фейда.',
      en: 'Trained in London and Istanbul academies with 3,000+ precision textured fade sessions delivered.',
    },
    diplomas: [
      {
        id: 'd-101',
        title: 'Master Men’s Precision Cutting Diploma',
        academy: 'London School of Barbering (UK)',
        year: 2018,
        credentialId: 'LSB-2018-8841',
        level: 'International Master',
      },
      {
        id: 'd-102',
        title: '2026 Modern Crop & Razor Fade Certificate',
        academy: 'Istanbul Hair & Grooming Institute',
        year: 2025,
        credentialId: 'IHGI-2025-4410',
        level: 'Advanced Honors',
      },
    ],
  },
  {
    id: 'b2',
    name: 'Jamshidbek Tursunov',
    initials: 'JT',
    photo: '/barbers/b2.jpg',
    experienceYears: 9,
    rating: 4.95,
    phone: '+998 90 311 22 02',
    role: {
      uz: 'Senior Stylist & Klassika Ustasi',
      ru: 'Старший Стилист & Мастер Классики',
      en: 'Senior Stylist & Classic Master',
    },
    specialty: {
      uz: 'Old Money Slick Back, Side Part, Scissor Cut',
      ru: 'Old Money Slick Back, Пробор, Стрижка ножницами',
      en: 'Old Money Slick Back, Side Part, Scissor Cut',
    },
    bio: {
      uz: 'Faqat qaychi texnikasi va biznes-klassika uslublari bo‘yicha 9 yillik tajribaga ega professional usta.',
      ru: 'Профессиональный мастер с 9-летним опытом работы в технике чистых ножниц и деловой классики.',
      en: 'Specialist with 9 years of pure scissor-over-comb mastery and executive gentleman styling.',
    },
    diplomas: [
      {
        id: 'd-201',
        title: 'Classic Gentleman Scissor Craft Diploma',
        academy: 'Milano Barber Academy (Italy)',
        year: 2019,
        credentialId: 'MBA-2019-1923',
        level: 'Gold Distinction',
      },
      {
        id: 'd-202',
        title: 'Executive Grooming & Beard Architecture',
        academy: 'Tashkent Pro Barber Guild',
        year: 2023,
        credentialId: 'TPBG-2023-0712',
        level: 'Certified Pro',
      },
    ],
  },
  {
    id: 'b3',
    name: 'Boburmirzo Qodirov',
    initials: 'BQ',
    photo: '/barbers/b3.jpg',
    experienceYears: 8,
    rating: 4.93,
    phone: '+998 90 311 22 03',
    role: {
      uz: '2026 Trend & Burst Fade Ustasi',
      ru: 'Мастер Трендов 2026 & Burst Fade',
      en: '2026 Trend & Burst Fade Specialist',
    },
    specialty: {
      uz: 'Burst Fade Mullet, Drop Fade, Curly Taper',
      ru: 'Burst Fade Mullet, Drop Fade, Кудрявый тейпер',
      en: 'Burst Fade Mullet, Drop Fade, Curly Taper',
    },
    bio: {
      uz: 'Yoshlar orasida eng ommabop 2026-yilgi zamonaviy fade va jingalak sochlar bilan ishlash bo‘yicha yetakchi mutaxassis.',
      ru: 'Ведущий специалист по молодёжным трендам 2026 года, burst fade и работе с кудрявыми волосами.',
      en: 'Lead specialist in 2026 youth trends, modern burst fades, and curly hair sculpting.',
    },
    diplomas: [
      {
        id: 'd-301',
        title: 'Urban Fade & Creative Taper Diploma',
        academy: 'Moscow Barber College',
        year: 2020,
        credentialId: 'MBC-2020-5590',
        level: 'Top Graduate',
      },
      {
        id: 'd-302',
        title: 'Curly Texture & Razor Line-Up Pro',
        academy: 'Dubai Grooming Summit',
        year: 2024,
        credentialId: 'DGS-2024-3018',
        level: 'International Cert',
      },
    ],
  },
  {
    id: 'b4',
    name: 'Dostonbek Karimov',
    initials: 'DK',
    photo: '/barbers/b4.jpg',
    experienceYears: 7,
    rating: 4.91,
    phone: '+998 90 311 22 04',
    role: {
      uz: 'Soqol Dizayneri & Kompleks Ustasi',
      ru: 'Дизайнер Бороды & Комплексный Уход',
      en: 'Beard Architect & Royal Shave Pro',
    },
    specialty: {
      uz: 'Hot Towel Shave, Beard Fade, Executive Cut',
      ru: 'Бритьё горячим полотенцем, Фейд бороды',
      en: 'Hot Towel Shave, Beard Fade, Executive Cut',
    },
    bio: {
      uz: 'Soqol geometriyasi, issiq sochiq bilan parvarish va teri parvarishi bo‘yicha 7 yillik tajribaga ega.',
      ru: '7 лет опыта в моделировании бороды, королевском бритье с горячим полотенцем и уходе за кожей.',
      en: '7 years crafting sharp beard geometry, hot towel rituals, and executive facial grooming.',
    },
    diplomas: [
      {
        id: 'd-401',
        title: 'Turkish Royal Shave & Beard Design Diploma',
        academy: 'Ankara Traditional Barber School',
        year: 2020,
        credentialId: 'ATBS-2020-6214',
        level: 'Master Craftsman',
      },
    ],
  },
  {
    id: 'b5',
    name: 'Azizbek Normatov',
    initials: 'AN',
    photo: '/barbers/b5.jpg',
    experienceYears: 6,
    rating: 4.89,
    phone: '+998 90 311 22 05',
    role: {
      uz: 'Taper & Buzz Cut Mutaxassisi',
      ru: 'Специалист по Taper & Buzz Cut',
      en: 'Taper & Sharp Buzz Specialist',
    },
    specialty: {
      uz: 'Low Taper, Mid Fade, Sharp Line-Up Buzz',
      ru: 'Low Taper, Mid Fade, Чёткий Buzz Cut',
      en: 'Low Taper, Mid Fade, Sharp Line-Up Buzz',
    },
    bio: {
      uz: 'Aniq chiziqlar, toza low-taper va tezkor zamonaviy qisqa soch turmaklari ustasi.',
      ru: 'Мастер чётких контуров, чистого low-taper и аккуратных коротких мужских стрижек.',
      en: 'Known for razor-sharp hairlines, seamless low tapers, and clean minimalist buzz cuts.',
    },
    diplomas: [
      {
        id: 'd-501',
        title: 'Precision Clipper & Taper Engineering',
        academy: 'Tashkent Barber Academy',
        year: 2021,
        credentialId: 'TBA-2021-1182',
        level: 'Honors Diploma',
      },
      {
        id: 'd-502',
        title: 'Men’s Scalp & Hairline Detailing',
        academy: 'Almaty Style Studio',
        year: 2024,
        credentialId: 'ASS-2024-8840',
        level: 'Pro Certificate',
      },
    ],
  },
  {
    id: 'b6',
    name: 'Shoxrux Rustamov',
    initials: 'SR',
    photo: '/barbers/b6.jpg',
    experienceYears: 5,
    rating: 4.88,
    phone: '+998 90 311 22 06',
    role: {
      uz: 'O‘rta & Uzun Sochlar Stilisti',
      ru: 'Стилист Средних & Длинных Стрижек',
      en: 'Medium & Long Hair Stylist',
    },
    specialty: {
      uz: 'Wolf Cut, Bro Flow, Layered Curtain Cut',
      ru: 'Wolf Cut, Bro Flow, Градуированный Curtain',
      en: 'Wolf Cut, Bro Flow, Layered Curtain Cut',
    },
    bio: {
      uz: 'Erkaklarning o‘rta va uzun sochlarini tabiiy qatlamli shaklda kesish hamda uslub berish ustasi.',
      ru: 'Специалист по объёмным каскадам, Bro Flow и удлинённым мужским стрижкам.',
      en: 'Expert in natural-flow layering, curtain bangs, and medium-to-long men’s silhouettes.',
    },
    diplomas: [
      {
        id: 'd-601',
        title: 'Long & Layered Men’s Editorial Hair Diploma',
        academy: 'Seoul Men’s Hair Lab',
        year: 2022,
        credentialId: 'SMHL-2022-9034',
        level: 'Editorial Pro',
      },
    ],
  },
  {
    id: 'b7',
    name: 'Ulug‘bek Xolmatov',
    initials: 'UX',
    photo: '/barbers/b7.jpg',
    experienceYears: 4,
    rating: 4.87,
    phone: '+998 90 311 22 07',
    role: {
      uz: 'Zamonaviy Fade & Styling Ustasi',
      ru: 'Мастер Современного Фейда & Укладки',
      en: 'Modern Fade & Styling Barber',
    },
    specialty: {
      uz: 'High Skin Fade, Pompadour, Messy Quiff',
      ru: 'High Skin Fade, Помпадур, Messy Quiff',
      en: 'High Skin Fade, Pompadour, Messy Quiff',
    },
    bio: {
      uz: 'Har bir mijozning bosh tuzilishiga mos individual fade va kundalik oson turmaklash texnikasi mutaxassisi.',
      ru: 'Подбирает индивидуальный фейд под форму головы и обучает лёгкой повседневной укладке.',
      en: 'Tailors high-contrast fades and effortless daily quiff styling to each client’s head shape.',
    },
    diplomas: [
      {
        id: 'd-701',
        title: 'Modern Barbershop Fundamentals & Fade',
        academy: 'Samarkand Master Barber School',
        year: 2022,
        credentialId: 'SMBS-2022-2471',
        level: 'Certified Barber',
      },
      {
        id: 'd-702',
        title: '2026 Men’s Texture & Matte Styling',
        academy: 'Tashkent Pro Barber Guild',
        year: 2026,
        credentialId: 'TPBG-2026-0195',
        level: '2026 Trend Master',
      },
    ],
  },
];

export function getUpcomingDates() {
  const result = [];
  const base = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    result.push({
      iso,
      offset: i,
    });
  }
  return result;
}

export function createInitialBookings() {
  const dates = getUpcomingDates();
  const today = dates[0].iso;
  const tomorrow = dates[1].iso;

  return [
    {
      id: 'bk-1',
      barberId: 'b1',
      styleId: 1,
      date: today,
      time: '10:00',
      clientName: 'Javohirbek M.',
      clientPhone: '+998 90 441 11 22',
      status: 'confirmed',
    },
    {
      id: 'bk-2',
      barberId: 'b1',
      styleId: 2,
      date: today,
      time: '14:00',
      clientName: 'Sanjar R.',
      clientPhone: '+998 93 551 77 10',
      status: 'confirmed',
    },
    {
      id: 'bk-3',
      barberId: 'b1',
      styleId: 47,
      date: today,
      time: '18:00',
      clientName: 'Otabek K.',
      clientPhone: '+998 97 102 33 44',
      status: 'confirmed',
    },
    {
      id: 'bk-4',
      barberId: 'b2',
      styleId: 11,
      date: today,
      time: '11:00',
      clientName: 'Farrux A.',
      clientPhone: '+998 91 200 18 90',
      status: 'confirmed',
    },
    {
      id: 'bk-5',
      barberId: 'b2',
      styleId: 12,
      date: today,
      time: '17:00',
      clientName: 'Rustam N.',
      clientPhone: '+998 90 882 40 12',
      status: 'confirmed',
    },
    {
      id: 'bk-6',
      barberId: 'b3',
      styleId: 2,
      date: today,
      time: '12:00',
      clientName: 'Behruz T.',
      clientPhone: '+998 99 712 09 01',
      status: 'confirmed',
    },
    {
      id: 'bk-7',
      barberId: 'b3',
      styleId: 3,
      date: today,
      time: '17:00',
      clientName: 'Iskandar S.',
      clientPhone: '+998 94 310 55 88',
      status: 'confirmed',
    },
    {
      id: 'bk-8',
      barberId: 'b4',
      styleId: 45,
      date: today,
      time: '13:00',
      clientName: 'Dilshod B.',
      clientPhone: '+998 90 777 12 34',
      status: 'confirmed',
    },
    {
      id: 'bk-9',
      barberId: 'b5',
      styleId: 31,
      date: today,
      time: '15:00',
      clientName: 'Shaxzod Z.',
      clientPhone: '+998 93 411 29 00',
      status: 'confirmed',
    },
    {
      id: 'bk-10',
      barberId: 'b6',
      styleId: 37,
      date: today,
      time: '16:00',
      clientName: 'Kamoliddin E.',
      clientPhone: '+998 91 912 65 43',
      status: 'confirmed',
    },
    {
      id: 'bk-11',
      barberId: 'b7',
      styleId: 6,
      date: today,
      time: '18:00',
      clientName: 'Miraziz H.',
      clientPhone: '+998 90 654 21 09',
      status: 'confirmed',
    },
    {
      id: 'bk-12',
      barberId: 'b1',
      styleId: 1,
      date: tomorrow,
      time: '11:00',
      clientName: 'Nodirbek Y.',
      clientPhone: '+998 95 223 19 88',
      status: 'confirmed',
    },
  ];
}
