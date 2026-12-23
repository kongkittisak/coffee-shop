import type { AtmosphereReview, ProductItem } from '../types/coffee';

export const HERO_IMAGE =
  '/src/assets/images/hero_cafe_atmosphere_1797989799023.jpg';
export const ATMOSPHERE_CORNER_IMAGE =
  '/src/assets/images/review_roastery_corner_1797989798731.jpg';

export const COFFEE_MENU: ProductItem[] = [
  {
    id: 'cof-dirty-house',
    category: 'coffee',
    name: 'บ้านไม้ เดอร์ตี้ (House Dirty)',
    subtitle: 'ริสเทรตโต้คู่ · นมเย็นจัด',
    description:
      'ช็อตเอสเปรสโซคั่วกลางเข้มสกัดช้าๆ ราดบนนมสดแช่เย็นจัดจนแยกชั้นเนียนนุ่ม ได้ความหอมคาราเมลและถั่วฮาเซลนัตเต็มคำ',
    price: 120,
    imageUrl: '/src/assets/images/coffee_signature_drinks_1797989798966.jpg',
    roastLevel: 'คั่วกลางเข้ม',
    origin: 'เชียงราย · แม่จันใต้',
    servingOptions: ['ไม่หวาน (0%)', 'หวานน้อย (25%)', 'หวานปกติ (50%)'],
    inStock: true,
  },
  {
    id: 'cof-iced-v60',
    category: 'coffee',
    name: 'ไอซ์ดริป แม่จันใต้ (Iced Pour Over)',
    subtitle: 'V60 · เบลนด์ประจำฤดู',
    description:
      'ดริปร้อนลงบนน้ำแข็งใสก้อนใหญ่เพื่อล็อกกลิ่นดอกไม้ขาว ส้มยูซุ และชาอู่หลง บอดี้ใส สดชื่นดื่มง่ายทั้งเช้าและบ่าย',
    price: 135,
    imageUrl: '/src/assets/images/coffee_iced_pour_over_1797989799552.jpg',
    roastLevel: 'คั่วอ่อน',
    origin: 'เชียงราย · Washed Process',
    servingOptions: ['เย็นไม่หวาน', 'ร้อน', 'แยกน้ำแข็ง'],
    inStock: true,
  },
  {
    id: 'cof-flat-white',
    category: 'coffee',
    name: 'แฟลตไวท์ ไมโครโฟม (Flat White)',
    subtitle: 'เอสเปรสโซคู่ · ฟองนมบาง',
    description:
      'รสกาแฟชัดเจนสมดุลกับฟองนมเนื้อละเอียดเนียนมือ เสิร์ฟในแก้วเซรามิกปั้นมือที่เก็บอุณหภูมิได้ดีเยี่ยม',
    price: 95,
    roastLevel: 'คั่วกลาง',
    origin: 'ดอยช้าง · Honey Process',
    servingOptions: ['ร้อน', 'เย็น (หวานน้อย)', 'นมโอ๊ต (+20 บาท)'],
    accentTone: 'bg-[#ECE9E1]',
    inStock: true,
  },
  {
    id: 'cof-yuzu-espresso',
    category: 'coffee',
    name: 'เอสเปรสโซ ยูซุโซดา (Yuzu Tonic)',
    subtitle: 'ซิตรัสสด · ซาบซ่า',
    description:
      'ผสานช็อตเอสเปรสโซคั่วกลางอ่อนกับน้ำส้มยูซุคั้นสดและโซดาซ่าบางๆ ตัดรสเปรี้ยวหวานสดชื่นเหมาะกับอากาศร้อน',
    price: 125,
    roastLevel: 'คั่วกลางอ่อน',
    origin: 'เอธิโอเปีย · Guji',
    servingOptions: ['หวานน้อย', 'ไม่เติมน้ำเชื่อม', 'แยกน้ำแข็ง'],
    accentTone: 'bg-[#E8EBE6]',
    inStock: true,
  },
  {
    id: 'cof-black-coconut',
    category: 'coffee',
    name: 'อเมริกาโน่ น้ำมะพร้าวบ้านแพ้ว',
    subtitle: 'น้ำมะพร้าวแท้ 100%',
    description:
      'ความหวานธรรมชาติของน้ำมะพร้าวน้ำหอมบ้านแพ้ว ราดด้วยช็อตอเมริกาโน่เข้มข้นหอมกลิ่นดาร์กช็อกโกแลต',
    price: 110,
    roastLevel: 'คั่วกลางเข้ม',
    origin: 'บราซิล · เบลนด์บ้านไม้',
    servingOptions: ['เย็น (ไม่เติมน้ำตาล)', 'แยกน้ำแข็ง'],
    accentTone: 'bg-[#EAE7DF]',
    inStock: true,
  },
  {
    id: 'cof-piccolo',
    category: 'coffee',
    name: 'พิคโคโล่ ลาเต้ (Piccolo Latte)',
    subtitle: 'แก้วเล็ก 120 มล. · กลมกล่อม',
    description:
      'เหมาะสำหรับคนชอบสัมผัสรสกาแฟชัดเจนแต่ยังคงความละมุนของนมร้อน หอมกลิ่นอัลมอนด์คั่วและทอฟฟี่',
    price: 90,
    roastLevel: 'คั่วกลาง',
    origin: 'เชียงใหม่ · ดอยสะเก็ด',
    servingOptions: ['ร้อนไม่หวาน', 'นมโอ๊ต (+20 บาท)'],
    accentTone: 'bg-[#ECEAE5]',
    inStock: true,
  },
];

export const BEANS_MENU: ProductItem[] = [
  {
    id: 'bean-doi-chang-250',
    category: 'bean',
    name: 'ดอยช้าง ซิงเกิลออริจิน',
    subtitle: 'คั่วกลาง · Honey Process',
    description:
      'โน้ตรสชาติ: แอปเปิ้ลแดง, น้ำผึ้งป่า, อัลมอนด์คั่ว เหมาะสำหรับชงเอสเปรสโซและโมกาพอท บรรจุถุงวาล์วกันอากาศคั่วสดใหม่ทุกล็อต',
    price: 380,
    imageUrl: '/src/assets/images/beans_single_origin_bag_1797989797419.jpg',
    roastLevel: 'คั่วกลาง',
    origin: 'เชียงราย · ความสูง 1,450 ม.',
    weight: '250 กรัม',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับดริป (Filter)', 'บดสำหรับเอสเปรสโซ'],
    inStock: true,
  },
  {
    id: 'bean-tasting-trio',
    category: 'bean',
    name: 'ชุดชิม 3 ระดับการคั่ว (Roast Trio)',
    subtitle: 'คั่วอ่อน · คั่วกลาง · คั่วเข้ม',
    description:
      'รวมเมล็ดอาราบิก้าไทยคัดพิเศษ 3 ถุงเล็ก (ถุงละ 100 กรัม) ให้คุณค้นหาระดับการคั่วที่เหมาะกับสไตล์การชงที่บ้านมากที่สุด',
    price: 490,
    imageUrl: '/src/assets/images/beans_espresso_roast_1797989801134.jpg',
    roastLevel: 'ครบ 3 ระดับ',
    origin: 'เชียงราย & เชียงใหม่',
    weight: '300 กรัม (3×100g)',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับดริป (Filter)', 'บดสำหรับเอสเปรสโซ'],
    inStock: true,
  },
  {
    id: 'bean-mae-jan-tai',
    category: 'bean',
    name: 'แม่จันใต้ วอชด์ (Filter)',
    subtitle: 'คั่วอ่อน · Washed Process',
    description:
      'กลิ่นดอกมะลิ, เปลือกส้ม, น้ำตาลทรายแดง ความเปรี้ยวสดใสสะอาดตา ออกแบบมาเพื่อสายดริป V60 และ Kalita Wave โดยเฉพาะ',
    price: 420,
    roastLevel: 'คั่วอ่อน',
    origin: 'เชียงราย · ความสูง 1,380 ม.',
    weight: '250 กรัม',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับดริป (Filter)', 'บดสำหรับเฟรนช์เพรส'],
    accentTone: 'bg-[#E9ECE8]',
    inStock: true,
  },
  {
    id: 'bean-baan-mai-blend',
    category: 'bean',
    name: 'บ้านไม้ เฮาส์เบลนด์ (Espresso)',
    subtitle: 'คั่วกลางเข้ม · Balanced Blend',
    description:
      'เบลนด์ประจำร้านที่ผสมเมล็ดบราซิลและไทยเหนือ โน้ตดาร์กช็อกโกแลต ถั่วแมคคาเดเมีย และคาราเมล เข้ากันดีเยี่ยมกับนมสด',
    price: 350,
    roastLevel: 'คั่วกลางเข้ม',
    origin: 'บราซิล · ดอยสะเก็ด',
    weight: '250 กรัม',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับเอสเปรสโซ', 'บดสำหรับโมกาพอท'],
    accentTone: 'bg-[#EAE7E0]',
    inStock: true,
  },
  {
    id: 'bean-ethiopia-guji',
    category: 'bean',
    name: 'เอธิโอเปีย กูจิ เนเชอรัล',
    subtitle: 'คั่วอ่อน · Natural Process',
    description:
      'โน้ตบลูเบอร์รีสุก, ลูกพีช, ชาเอิร์ลเกรย์ กลิ่นหอมฟุ้งชัดเจนตั้งแต่เปิดถุง สกัดออกมาได้รสผลไม้ฉ่ำยาวนาน',
    price: 540,
    roastLevel: 'คั่วอ่อน',
    origin: 'เอธิโอเปีย · ความสูง 2,050 ม.',
    weight: '200 กรัม',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับดริป (Filter)', 'บดสำหรับ Aeropress'],
    accentTone: 'bg-[#ECE9E3]',
    inStock: true,
  },
  {
    id: 'bean-chiang-dao-dark',
    category: 'bean',
    name: 'เชียงดาว ฟูลบอดี้ (Dark Roast)',
    subtitle: 'คั่วเข้ม · Classic Thai',
    description:
      'หอมควันอ่อนๆ โกโก้เข้มข้น และเครื่องเทศนุ่มๆ ไม่ขมไหม้ เหมาะสำหรับกาแฟเย็นแบบไทยหรือผู้ชอบความเข้มเต็มแก้ว',
    price: 320,
    roastLevel: 'คั่วเข้ม',
    origin: 'เชียงใหม่ · ความสูง 1,300 ม.',
    weight: '250 กรัม',
    servingOptions: ['เมล็ดเต็ม (Whole Bean)', 'บดสำหรับเอสเปรสโซ', 'บดสำหรับโมกาพอท'],
    accentTone: 'bg-[#E5E3DD]',
    inStock: true,
  },
];

export const INITIAL_REVIEWS: AtmosphereReview[] = [
  {
    id: 'rev-1',
    authorName: 'กิตติศักดิ์ วรวัฒน์',
    authorRole: 'สถาปนิก',
    visitContext: 'ช่วงเช้าวันธรรมดา · นั่งทำงาน',
    rating: 5,
    comment:
      'แสงเช้าที่ส่องผ่านผ้าม่านลินินลงบนเคาน์เตอร์หินอ่อนทำให้ร้านสงบมาก สั่งดริปเมล็ดแม่จันใต้แล้วรู้สึกเหมือนได้พักใจก่อนเริ่มงาน กลิ่นกาแฟคั่วหอมฟุ้งทั้งร้านแต่ไม่ฉุนเลยครับ',
    createdAt: '2026-12-18T09:20:00Z',
  },
  {
    id: 'rev-2',
    authorName: 'พิมพ์ชนก เจริญสุข',
    authorRole: 'นักออกแบบกราฟิก',
    visitContext: 'บ่ายวันเสาร์ · รับที่ร้าน',
    rating: 5,
    comment:
      'ชอบบรรยากาศโต๊ะไม้สักริมหน้าต่างที่สุดค่ะ มุมอ่านหนังสือเงียบกำลังดี เพลงคลอเบาๆ กาแฟเดอร์ตี้ละมุนมาก แยกชั้นสวยและไม่หวานเลี่ยนเลย',
    createdAt: '2026-12-19T14:40:00Z',
  },
  {
    id: 'rev-3',
    authorName: 'ธนพล อัศวเมธี',
    authorRole: 'ลูกค้าประจำ',
    visitContext: 'สั่งเมล็ดกาแฟ · จัดส่งถึงบ้าน',
    rating: 5,
    comment:
      'สั่งเมล็ดคั่วกลางจากที่นี่ประจำ ระบบแจ้งเตือนเสียงเมื่อแพ็กของเสร็จช่วยได้มาก ไม่ต้องคอยรีเฟรชหน้าจอ และเมล็ดสดใหม่ทุกถุงจริงๆ คั่วไม่เกินสามวันก่อนส่ง',
    createdAt: '2026-12-21T11:05:00Z',
  },
];

export const ORDER_STATUS_META: Record<
  string,
  { label: string; customerHint: string; toneClass: string }
> = {
  awaiting_payment: {
    label: 'รอชำระเงิน QR',
    customerHint: 'กรุณาสแกน PromptPay QR Code เพื่อชำระเงิน',
    toneClass: 'text-[#8A5A33]',
  },
  awaiting_confirmation: {
    label: 'รอยืนยันออร์เดอร์',
    customerHint: 'ชำระเงินแล้ว กดยืนยันออร์เดอร์เพื่อส่งหมายเลขให้พนักงาน',
    toneClass: 'text-[#8A5A33]',
  },
  pending_staff: {
    label: 'ส่งให้พนักงานแล้ว',
    customerHint: 'กำลังรอพนักงานกดรับออร์เดอร์',
    toneClass: 'text-[#5F5B54]',
  },
  preparing: {
    label: 'กำลังผลิตสินค้า',
    customerHint: 'บาริสต้าและทีมงานกำลังเตรียมสินค้าให้คุณอย่างประณีต',
    toneClass: 'text-[#1F4A3C]',
  },
  ready: {
    label: 'พร้อมรับที่ร้าน',
    customerHint: 'สินค้าเสร็จเรียบร้อยแล้ว สามารถรับได้ที่เคาน์เตอร์หน้าบาร์',
    toneClass: 'text-[#1F4A3C]',
  },
  shipping: {
    label: 'กำลังจัดส่ง',
    customerHint: 'สินค้าผลิตเสร็จและออกจากร้านเพื่อจัดส่งถึงคุณแล้ว',
    toneClass: 'text-[#1F4A3C]',
  },
  completed: {
    label: 'รับสินค้าแล้ว',
    customerHint: 'ขอบคุณที่อุดหนุนโรงคั่วบ้านไม้',
    toneClass: 'text-[#5F5B54]',
  },
};

export const DELIVERY_FEE_THB = 40;
