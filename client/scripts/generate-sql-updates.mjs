// generate-sql-updates.mjs  – run once: node client/scripts/generate-sql-updates.mjs
import { writeFileSync } from 'fs';

const UNS = (id) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&q=80&w=400&h=400';

const MAP = {
  p1: '/products/p1.jpg',
  p2: '/products/p2.jpg',
  p3: '/products/p3.jpg',
  p9: UNS('photo-1558618666-fcd25c85cd64'),
  p10: '/products/p10.jpg',
  p11: UNS('photo-1569050467447-ce54b3bbc37d'),
  p12: UNS('photo-1660224286794-fc173fa9295c'),
  p13: '/products/p13.jpg',
  p14: UNS('photo-1518110925495-5fe2fda0442c'),
  p15: '/products/p15.jpg',
  p43: UNS('photo-1618512496248-a07fe83aa8cb'),
  p44: '/products/p44.jpg',
  p45: UNS('photo-1603596310923-dbb12732f9c7'),
  p4:  UNS('photo-1641693148759-843d17ceac24'),
  p8:  UNS('photo-1509440159596-0249088772ff'),
  p16: UNS('photo-1566478989037-eec170784d0b'),
  p17: UNS('photo-1588345921523-c2dcdb7f1dcd'),
  p18: '/products/p18.jpg',
  p19: UNS('photo-1553909489-cd47e0907980'),
  p20: UNS('photo-1558961363-fa8fdf82db35'),
  p21: UNS('photo-1708746333890-8e775f97f0a6'),
  p46: UNS('photo-1613919113640-25732ec5e61f'),
  p47: UNS('photo-1548365328-8c6db3220e4c'),
  p5:  UNS('photo-1556679343-c7306c1976bc'),
  p22: UNS('photo-1548036328-c9fa89d128fa'),
  p23: UNS('photo-1625772299848-391b6a87d7b3'),
  p24: UNS('photo-1611162617213-7d7a39e9b1d7'),
  p25: UNS('photo-1600271886742-f049cd451bba'),
  p26: UNS('photo-1622483767028-3f66f32aef97'),
  p27: UNS('photo-1612676855298-c7116c892b1a'),
  p28: UNS('photo-1499638673689-79a0b5115d87'),
  p48: UNS('photo-1563636619-e9143da7973b'),
  p49: UNS('photo-1758960605961-353a4e0958fa'),
  p6:  UNS('photo-1649005011845-ef225c89da86'),
  p29: UNS('photo-1585771724684-38269d6639fd'),
  p30: UNS('photo-1550963295-019d8a8a61c5'),
  p31: UNS('photo-1583947581924-860bda6a26df'),
  p32: UNS('photo-1563453392212-326f5e854473'),
  p33: UNS('photo-1597348989645-46b190ce4918'),
  p34: UNS('photo-1582735689369-4fe89db7114c'),
  p35: UNS('photo-1556909114-f6e7ad7d3136'),
  p50: UNS('photo-1583947215259-38e31be8751f'),
  p51: UNS('photo-1512418490979-92798cec1380'),
  p7:  UNS('photo-1712168044214-f5a272c23a5b'),
  p36: UNS('photo-1600857544200-b2f666a9a2ec'),
  p37: UNS('photo-1522338242992-e1a54906a8da'),
  p38: UNS('photo-1637834961664-a11eccff9fe2'),
  p39: UNS('photo-1598440947619-2c35fc9aa908'),
  p40: UNS('photo-1526947425960-945c6e72858f'),
  p41: UNS('photo-1764312270936-adb508140a6d'),
  p42: UNS('photo-1556228578-8c89e6adf883'),
  p52: UNS('photo-1631729371254-42c2892f0e6e'),
  p53: UNS('photo-1520013573795-38516d2661e4'),
};

const lines = Object.entries(MAP).map(
  ([id, url]) => `UPDATE public.products SET image_url = '${url}' WHERE id = '${id}';`
);

const sql = [
  '-- Jalankan di Supabase SQL Editor (paste semua, lalu klik Run)',
  '-- Update image_url semua produk Mayo Mart - 53 produk',
  '',
  ...lines,
  '',
  'SELECT id, name, image_url FROM public.products ORDER BY id;',
].join('\n');

writeFileSync('d:/SMT 5/minimarket/supabase/update-images.sql', sql);
console.log('Written supabase/update-images.sql with', lines.length, 'UPDATE statements');
