// Script: update-supabase-images.mjs
// Run: node client/scripts/update-supabase-images.mjs
// Updates all 53 product image_url values in Supabase via REST API

const SUPABASE_URL = 'https://quyjvtdtaaqkivwhhpts.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1eWp2dGR0YWFxa2l2d2hocHRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEwMzkzNDMsImV4cCI6MjEwNjYxNTM0M30.lQnFd1isDtIOV6BOKEbgDtft4fqouLtr1g4lzhhvt8Y';

const UNS = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=400&h=400`;

// Map of product id -> new image_url (matches mockData.ts exactly)
const IMAGE_MAP = {
  // SEMBAKO (c3)
  p1:  '/products/p1.jpg',
  p2:  '/products/p2.jpg',
  p3:  '/products/p3.jpg',
  p9:  UNS('photo-1558618666-fcd25c85cd64'),  // gula pasir
  p10: '/products/p10.jpg',
  p11: UNS('photo-1569050467447-ce54b3bbc37d'), // mie sedaap
  p12: UNS('photo-1660224286794-fc173fa9295c'), // telur ayam
  p13: '/products/p13.jpg',
  p14: UNS('photo-1518110925495-5fe2fda0442c'), // garam
  p15: '/products/p15.jpg',
  p43: UNS('photo-1618512496248-a07fe83aa8cb'), // bawang merah
  p44: '/products/p44.jpg',
  p45: UNS('photo-1603596310923-dbb12732f9c7'), // blue band margarin

  // MAKANAN RINGAN (c1)
  p4:  UNS('photo-1641693148759-843d17ceac24'), // chitato
  p8:  UNS('photo-1509440159596-0249088772ff'), // sari roti
  p16: UNS('photo-1566478989037-eec170784d0b'), // taro net
  p17: UNS('photo-1588345921523-c2dcdb7f1dcd'), // oreo
  p18: '/products/p18.jpg',
  p19: UNS('photo-1553909489-cd47e0907980'),    // kacang dua kelinci
  p20: UNS('photo-1558961363-fa8fdf82db35'),    // wafer tango
  p21: UNS('photo-1708746333890-8e775f97f0a6'), // piattos
  p46: UNS('photo-1613919113640-25732ec5e61f'), // lays rumput laut
  p47: UNS('photo-1548365328-8c6db3220e4c'),    // biskuit roma

  // MINUMAN (c2)
  p5:  UNS('photo-1556679343-c7306c1976bc'),    // teh pucuk
  p22: UNS('photo-1548036328-c9fa89d128fa'),    // aqua
  p23: UNS('photo-1625772299848-391b6a87d7b3'), // pocari sweat
  p24: UNS('photo-1611162617213-7d7a39e9b1d7'), // good day
  p25: UNS('photo-1600271886742-f049cd451bba'), // floridina
  p26: UNS('photo-1622483767028-3f66f32aef97'), // coca-cola
  p27: UNS('photo-1612676855298-c7116c892b1a'), // susu kental manis
  p28: UNS('photo-1499638673689-79a0b5115d87'), // es teh indonesia
  p48: UNS('photo-1563636619-e9143da7973b'),    // bear brand
  p49: UNS('photo-1758960605961-353a4e0958fa'), // yakult

  // KEBUTUHAN RUMAH (c4)
  p6:  UNS('photo-1649005011845-ef225c89da86'), // rinso
  p29: UNS('photo-1585771724684-38269d6639fd'), // sunlight
  p30: UNS('photo-1550963295-019d8a8a61c5'),    // baygon
  p31: UNS('photo-1583947581924-860bda6a26df'), // tisu paseo
  p32: UNS('photo-1563453392212-326f5e854473'), // wipol
  p33: UNS('photo-1597348989645-46b190ce4918'), // kantong plastik
  p34: UNS('photo-1582735689369-4fe89db7114c'), // soklin
  p35: UNS('photo-1556909114-f6e7ad7d3136'),    // mama lemon
  p50: UNS('photo-1583947215259-38e31be8751f'), // hit anti nyamuk
  p51: UNS('photo-1512418490979-92798cec1380'), // molto

  // PERAWATAN DIRI (c5)
  p7:  UNS('photo-1712168044214-f5a272c23a5b'), // pepsodent pasta
  p36: UNS('photo-1600857544200-b2f666a9a2ec'), // sabun lifebuoy
  p37: UNS('photo-1522338242992-e1a54906a8da'), // shampoo clear
  p38: UNS('photo-1637834961664-a11eccff9fe2'), // rexona
  p39: UNS('photo-1598440947619-2c35fc9aa908'), // vaseline
  p40: UNS('photo-1526947425960-945c6e72858f'), // nivea sunblock
  p41: UNS('photo-1764312270936-adb508140a6d'), // charm
  p42: UNS('photo-1556228578-8c89e6adf883'),    // garnier masker
  p52: UNS('photo-1631729371254-42c2892f0e6e'), // biore
  p53: UNS('photo-1520013573795-38516d2661e4'), // sikat gigi pepsodent
};

const HEADERS = {
  apikey: ANON_KEY,
  Authorization: `Bearer ${ANON_KEY}`,
  'Content-Type': 'application/json',
};

async function updateProduct(id, imageUrl) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
    method: 'PATCH',
    headers: { ...HEADERS, Prefer: 'return=minimal' },
    body: JSON.stringify({ image_url: imageUrl }),
  });
  return { id, status: res.status, ok: res.status === 204 || res.status === 200 };
}

async function main() {
  const entries = Object.entries(IMAGE_MAP);
  console.log(`Updating ${entries.length} products...`);
  
  const results = await Promise.all(entries.map(([id, url]) => updateProduct(id, url)));
  
  const failed = results.filter(r => !r.ok);
  const ok = results.filter(r => r.ok);
  
  console.log(`\n✅ Success: ${ok.length}`);
  if (failed.length > 0) {
    console.log(`❌ Failed: ${failed.length}`);
    console.log(JSON.stringify(failed, null, 2));
  } else {
    console.log('All products updated successfully!');
  }
}

main().catch(console.error);
