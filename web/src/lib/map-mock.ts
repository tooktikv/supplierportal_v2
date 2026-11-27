/** Sample places for the map mock-up search. Replace with the real Geocoding API once a Google key is configured. */
const PLACES: { names: string[]; pos: [number, number] }[] = [
  { names: ["กรุงเทพ", "bangkok"], pos: [13.7563, 100.5018] },
  { names: ["สีลม", "silom"], pos: [13.7279, 100.5241] },
  { names: ["สยาม", "siam"], pos: [13.7455, 100.534] },
  { names: ["สุขุมวิท", "sukhumvit"], pos: [13.7377, 100.5601] },
  { names: ["ลาดพร้าว", "ladprao"], pos: [13.803, 100.574] },
  { names: ["จตุจักร", "chatuchak"], pos: [13.8, 100.553] },
  { names: ["บางนา", "bangna"], pos: [13.6679, 100.6048] },
  { names: ["บางพลี", "bangplee"], pos: [13.6, 100.7] },
  { names: ["สมุทรปราการ", "samut prakan"], pos: [13.5991, 100.5968] },
  { names: ["ปากเกร็ด", "pak kret"], pos: [13.913, 100.498] },
  { names: ["ชลบุรี", "chonburi"], pos: [13.3611, 100.9847] },
  { names: ["ศรีราชา", "sriracha"], pos: [13.1736, 100.9301] },
  { names: ["เชียงใหม่", "chiang mai"], pos: [18.7883, 98.9853] },
  { names: ["ภูเก็ต", "phuket"], pos: [7.8804, 98.3923] },
];

export const MOCK_PLACE_NAMES = ["สีลม", "สยาม", "สุขุมวิท", "บางนา", "เชียงใหม่"];

export async function mockGeocode(query: string): Promise<[number, number] | null> {
  const q = query.trim().toLowerCase();
  await new Promise((resolve) => setTimeout(resolve, 250));
  return PLACES.find((p) => p.names.some((n) => q.includes(n)))?.pos ?? null;
}

/** Approximate centres of the sample districts in the address master data; the mock-up treats them as the geocoded address. */
export const MOCK_DISTRICTS: { province: string; district: string; pos: [number, number] }[] = [
  { province: "กรุงเทพมหานคร", district: "บางรัก", pos: [13.727, 100.523] },
  { province: "กรุงเทพมหานคร", district: "คลองเตย", pos: [13.722, 100.57] },
  { province: "กรุงเทพมหานคร", district: "จตุจักร", pos: [13.803, 100.553] },
  { province: "นนทบุรี", district: "เมืองนนทบุรี", pos: [13.86, 100.516] },
  { province: "นนทบุรี", district: "ปากเกร็ด", pos: [13.913, 100.498] },
  { province: "สมุทรปราการ", district: "เมืองสมุทรปราการ", pos: [13.599, 100.597] },
  { province: "สมุทรปราการ", district: "บางพลี", pos: [13.6, 100.7] },
  { province: "ชลบุรี", district: "เมืองชลบุรี", pos: [13.361, 100.985] },
  { province: "ชลบุรี", district: "ศรีราชา", pos: [13.174, 100.93] },
  { province: "เชียงใหม่", district: "เมืองเชียงใหม่", pos: [18.788, 98.985] },
  { province: "เชียงใหม่", district: "สารภี", pos: [18.701, 99.015] },
];

/**
 * Sample addresses for the address search in the mock-up. Province, district and sub-district match the address master data,
 * and each position lies within 1 km of its district centre in MOCK_DISTRICTS, so the pin passes the address check.
 */
export const MOCK_ADDRESSES: { names: string[]; label: string; line1: string; subdistrict: string; district: string; province: string; postal: string; country: string; pos: [number, number] }[] = [
  { names: ["สีลม", "silom", "บางรัก", "bang rak", "กรุงเทพ", "bangkok"], label: "ถนนสีลม แขวงสีลม เขตบางรัก กรุงเทพมหานคร 10500", line1: "ถนนสีลม", subdistrict: "สีลม", district: "บางรัก", province: "กรุงเทพมหานคร", postal: "10500", country: "ไทย", pos: [13.7279, 100.5241] },
  { names: ["สุริยวงศ์", "suriyawong", "บางรัก", "bang rak"], label: "ถนนสุริยวงศ์ แขวงสุริยวงศ์ เขตบางรัก กรุงเทพมหานคร 10500", line1: "ถนนสุริยวงศ์", subdistrict: "สุริยวงศ์", district: "บางรัก", province: "กรุงเทพมหานคร", postal: "10500", country: "ไทย", pos: [13.7262, 100.5222] },
  { names: ["คลองเตย", "khlong toei", "พระราม 4", "rama 4"], label: "ถนนพระราม 4 แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110", line1: "ถนนพระราม 4", subdistrict: "คลองเตย", district: "คลองเตย", province: "กรุงเทพมหานคร", postal: "10110", country: "ไทย", pos: [13.7225, 100.57] },
  { names: ["จตุจักร", "chatuchak", "พหลโยธิน", "phahonyothin"], label: "ถนนพหลโยธิน แขวงจตุจักร เขตจตุจักร กรุงเทพมหานคร 10900", line1: "ถนนพหลโยธิน", subdistrict: "จตุจักร", district: "จตุจักร", province: "กรุงเทพมหานคร", postal: "10900", country: "ไทย", pos: [13.803, 100.553] },
  { names: ["เมืองนนทบุรี", "nonthaburi", "นนทบุรี", "ติวานนท์"], label: "ถนนติวานนท์ ตำบลตลาดขวัญ อำเภอเมืองนนทบุรี นนทบุรี 11000", line1: "ถนนติวานนท์", subdistrict: "ตลาดขวัญ", district: "เมืองนนทบุรี", province: "นนทบุรี", postal: "11000", country: "ไทย", pos: [13.86, 100.516] },
  { names: ["ปากเกร็ด", "pak kret", "แจ้งวัฒนะ"], label: "ถนนแจ้งวัฒนะ ตำบลปากเกร็ด อำเภอปากเกร็ด นนทบุรี 11120", line1: "ถนนแจ้งวัฒนะ", subdistrict: "ปากเกร็ด", district: "ปากเกร็ด", province: "นนทบุรี", postal: "11120", country: "ไทย", pos: [13.913, 100.498] },
  { names: ["สมุทรปราการ", "samut prakan", "ปากน้ำ", "เมืองสมุทรปราการ"], label: "ถนนสุขุมวิท ตำบลปากน้ำ อำเภอเมืองสมุทรปราการ สมุทรปราการ 10270", line1: "ถนนสุขุมวิท", subdistrict: "ปากน้ำ", district: "เมืองสมุทรปราการ", province: "สมุทรปราการ", postal: "10270", country: "ไทย", pos: [13.5991, 100.5968] },
  { names: ["บางพลี", "bang phli", "bangplee", "บางนา-ตราด", "bangna"], label: "ถนนบางนา-ตราด กม.18 ตำบลบางพลีใหญ่ อำเภอบางพลี สมุทรปราการ 10540", line1: "ถนนบางนา-ตราด กม.18", subdistrict: "บางพลีใหญ่", district: "บางพลี", province: "สมุทรปราการ", postal: "10540", country: "ไทย", pos: [13.6, 100.7] },
  { names: ["ชลบุรี", "chonburi", "บางปลาสร้อย", "เมืองชลบุรี"], label: "ถนนวชิรปราการ ตำบลบางปลาสร้อย อำเภอเมืองชลบุรี ชลบุรี 20000", line1: "ถนนวชิรปราการ", subdistrict: "บางปลาสร้อย", district: "เมืองชลบุรี", province: "ชลบุรี", postal: "20000", country: "ไทย", pos: [13.361, 100.985] },
  { names: ["ศรีราชา", "sriracha"], label: "ถนนสุขุมวิท ตำบลศรีราชา อำเภอศรีราชา ชลบุรี 20110", line1: "ถนนสุขุมวิท", subdistrict: "ศรีราชา", district: "ศรีราชา", province: "ชลบุรี", postal: "20110", country: "ไทย", pos: [13.174, 100.93] },
  { names: ["เชียงใหม่", "chiang mai", "พระสิงห์", "เมืองเชียงใหม่"], label: "ถนนราชดำเนิน ตำบลพระสิงห์ อำเภอเมืองเชียงใหม่ เชียงใหม่ 50200", line1: "ถนนราชดำเนิน", subdistrict: "พระสิงห์", district: "เมืองเชียงใหม่", province: "เชียงใหม่", postal: "50200", country: "ไทย", pos: [18.788, 98.985] },
  { names: ["สารภี", "saraphi", "ยางเนิ้ง"], label: "ถนนเชียงใหม่-ลำพูน ตำบลยางเนิ้ง อำเภอสารภี เชียงใหม่ 50140", line1: "ถนนเชียงใหม่-ลำพูน", subdistrict: "ยางเนิ้ง", district: "สารภี", province: "เชียงใหม่", postal: "50140", country: "ไทย", pos: [18.701, 99.015] },
];

export const MOCK_ADDRESS_EXAMPLES = ["สีลม", "บางพลี", "ศรีราชา", "เชียงใหม่"];
