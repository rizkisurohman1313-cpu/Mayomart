import type { Product, Category } from '../types';
import { getProductImageUrl } from './productImages';

export const categoriesData: Category[] = [
  { id: 'c1', name: 'Makanan Ringan', iconName: 'Cookie' },
  { id: 'c2', name: 'Minuman', iconName: 'Coffee' },
  { id: 'c3', name: 'Sembako', iconName: 'Wheat' },
  { id: 'c4', name: 'Kebutuhan Rumah', iconName: 'Home' },
  { id: 'c5', name: 'Perawatan Diri', iconName: 'Smile' },
];


export const productsData: Product[] = [
  // ─── SEMBAKO (c3) ─────────────────────────────────────
  {
    id: 'p1',
    name: 'Indomie Goreng Spesial',
    categoryId: 'c3',
    price: 3100,
    originalPrice: 3100,
    weightOrSize: '85g',
    imageUrl: getProductImageUrl('c1'),
    stock: 150,
    description: 'Mie instan goreng favorit keluarga Indonesia.',
    tier: 'essential'
  },
  {
    id: 'p2',
    name: 'Beras Setra Ramos 5Kg',
    categoryId: 'c3',
    price: 69500,
    originalPrice: 69500,
    weightOrSize: '5kg',
    imageUrl: getProductImageUrl('p2'),
    stock: 25,
    description: 'Beras kualitas premium, pulen dan putih.',
    tier: 'essential'
  },
  {
    id: 'p3',
    name: 'Minyak Goreng Bimoli 2L',
    categoryId: 'c3',
    price: 36000,
    originalPrice: 36000,
    weightOrSize: '2 Pouch',
    imageUrl: getProductImageUrl('p3'),
    stock: 50,
    description: 'Minyak goreng kelapa sawit bermutu.',
    tier: 'essential'
  },
  {
    id: 'p9',
    name: 'Gula Pasir Gulaku 1Kg',
    categoryId: 'c3',
    price: 16000,
    originalPrice: 16000,
    weightOrSize: '1kg',
    // White granulated sugar in a bag / bowl
    imageUrl: getProductImageUrl('p9'),
    stock: 80,
    description: 'Gula pasir putih bersih berkualitas tinggi.',
    tier: 'essential'
  },
  {
    id: 'p10',
    name: 'Tepung Terigu Segitiga Biru',
    categoryId: 'c3',
    price: 13500,
    originalPrice: 13500,
    weightOrSize: '1kg',
    imageUrl: getProductImageUrl('p10'),
    stock: 60,
    description: 'Tepung terigu serbaguna untuk masakan dan kue.',
    tier: 'essential'
  },
  {
    id: 'p11',
    name: 'Mie Sedaap Goreng',
    categoryId: 'c3',
    price: 3300,
    originalPrice: 3300,
    weightOrSize: '87g',
    // Instant noodle packet (different from p1)
    imageUrl: getProductImageUrl('p11'),
    stock: 200,
    description: 'Mie instan goreng gurih pilihan keluarga.',
    tier: 'essential'
  },
  {
    id: 'p12',
    name: 'Telur Ayam Kampung',
    categoryId: 'c3',
    price: 32000,
    originalPrice: 32000,
    weightOrSize: '1 Kg (isi ±16 butir)',
    // Carton of farm-fresh eggs
    imageUrl: getProductImageUrl('p12'),
    stock: 40,
    description: 'Telur ayam kampung segar, bergizi dan lezat.',
    tier: 'essential'
  },
  {
    id: 'p13',
    name: 'Kecap Manis ABC Sedang',
    categoryId: 'c3',
    price: 11500,
    originalPrice: 11500,
    weightOrSize: '275ml',
    imageUrl: getProductImageUrl('p13'),
    stock: 90,
    description: 'Kecap manis kental dan gurih untuk semua masakan.',
    tier: 'essential'
  },
  {
    id: 'p14',
    name: 'Garam Dapur Refina',
    categoryId: 'c3',
    price: 4500,
    originalPrice: 4500,
    weightOrSize: '500g',
    // Salt in a bag / salt crystals
    imageUrl: getProductImageUrl('p14'),
    stock: 120,
    description: 'Garam beryodium halus untuk memasak sehari-hari.',
    tier: 'essential'
  },
  {
    id: 'p15',
    name: 'Susu Ultra Milk Full Cream',
    categoryId: 'c3',
    price: 6500,
    originalPrice: 6500,
    weightOrSize: '250ml',
    imageUrl: getProductImageUrl('p15'),
    stock: 100,
    description: 'Susu UHT full cream kaya nutrisi untuk keluarga.',
    tier: 'essential'
  },
  {
    id: 'p43',
    name: 'Bawang Merah Brebes',
    categoryId: 'c3',
    price: 15000,
    originalPrice: 18000,
    weightOrSize: '500g',
    // Fresh red shallots / small red onions
    imageUrl: getProductImageUrl('p43'),
    stock: 40,
    description: 'Bawang merah segar pilihan langsung dari petani lokal.',
    tier: 'essential',
    isSubsidized: true
  },
  {
    id: 'p44',
    name: 'Cabe Merah Keriting',
    categoryId: 'c3',
    price: 12000,
    originalPrice: 12000,
    weightOrSize: '250g',
    imageUrl: getProductImageUrl('p44'),
    stock: 25,
    description: 'Cabe merah keriting pedas dan segar kualitas super.',
    tier: 'essential'
  },
  {
    id: 'p45',
    name: 'Blue Band Margarin Serbaguna',
    categoryId: 'c3',
    price: 9500,
    originalPrice: 9500,
    weightOrSize: '200g',
    // Butter / margarine block
    imageUrl: getProductImageUrl('p45'),
    stock: 80,
    description: 'Margarin bergizi tinggi, cocok untuk roti dan masakan.',
    tier: 'essential'
  },

  // ─── MAKANAN RINGAN (c1) ─────────────────────────────
  {
    id: 'p4',
    name: 'Chitato Sapi Panggang',
    categoryId: 'c1',
    price: 11500,
    originalPrice: 11500,
    weightOrSize: '68g',
    // Potato chips bag retail packaging
    imageUrl: getProductImageUrl('p4'),
    stock: 0,
    description: 'Keripik kentang dengan rasa sapi panggang yang lezat.',
    tier: 'premium'
  },
  {
    id: 'p8',
    name: 'Sari Roti Tawar Spesial',
    categoryId: 'c1',
    price: 15000,
    originalPrice: 15000,
    weightOrSize: '1 Bungkus',
    // Sliced white bread loaf in packaging
    imageUrl: getProductImageUrl('p8'),
    stock: 12,
    description: 'Roti tawar lembut cocok untuk sarapan.',
    tier: 'essential'
  },
  {
    id: 'p16',
    name: 'Taro Net Snack Sapi',
    categoryId: 'c1',
    price: 7500,
    originalPrice: 7500,
    weightOrSize: '160g',
    // Net-shaped snack / different chips bag (unique from p4)
    imageUrl: getProductImageUrl('p16'),
    stock: 35,
    description: 'Snack kentang berbentuk jaring-jaring renyah gurih.',
    tier: 'premium'
  },
  {
    id: 'p17',
    name: 'Biskuit Oreo Vanilla',
    categoryId: 'c1',
    price: 9500,
    originalPrice: 9500,
    weightOrSize: '119g (isi 9 keping)',
    // Oreo cookies packet / sandwich cookies
    imageUrl: getProductImageUrl('p17'),
    stock: 75,
    description: 'Biskuit coklat dengan isian krim vanilla ikonik.',
    tier: 'premium'
  },
  {
    id: 'p18',
    name: 'Cokelat Silverqueen Cashew',
    categoryId: 'c1',
    price: 13000,
    originalPrice: 13000,
    weightOrSize: '62g',
    imageUrl: getProductImageUrl('p18'),
    stock: 50,
    description: 'Cokelat susu premium dengan kacang mede pilihan.',
    tier: 'premium'
  },
  {
    id: 'p19',
    name: 'Kacang Dua Kelinci Original',
    categoryId: 'c1',
    price: 14500,
    originalPrice: 14500,
    weightOrSize: '200g',
    // Peanuts in retail bag
    imageUrl: getProductImageUrl('p19'),
    stock: 60,
    description: 'Kacang tanah renyah dan gurih, cemilan favorit.',
    tier: 'essential'
  },
  {
    id: 'p20',
    name: 'Wafer Tango Original',
    categoryId: 'c1',
    price: 8000,
    originalPrice: 8000,
    weightOrSize: '130g',
    // Wafer sticks / chocolate wafer in packaging
    imageUrl: getProductImageUrl('p20'),
    stock: 45,
    description: 'Wafer lapis coklat dengan tekstur renyah.',
    tier: 'premium'
  },
  {
    id: 'p21',
    name: 'Piattos Keju',
    categoryId: 'c1',
    price: 11000,
    originalPrice: 11000,
    weightOrSize: '66g',
    // Cheese puff snack / flavored chips in bag
    imageUrl: getProductImageUrl('p21'),
    stock: 30,
    description: 'Keripik kentang rasa keju ala Eropa, aroma menggugah.',
    tier: 'premium'
  },
  {
    id: 'p46',
    name: 'Lays Rasa Rumput Laut',
    categoryId: 'c1',
    price: 11500,
    originalPrice: 11500,
    weightOrSize: '68g',
    // Thin potato chips / Lay's style bag (unique from p4 & p16)
    imageUrl: getProductImageUrl('p46'),
    stock: 60,
    description: 'Keripik kentang renyah dengan taburan bumbu rumput laut gurih.',
    tier: 'premium'
  },
  {
    id: 'p47',
    name: 'Biskuit Roma Kelapa',
    categoryId: 'c1',
    price: 12500,
    originalPrice: 14000,
    weightOrSize: '300g',
    // Round cookies / biscuit packaging
    imageUrl: getProductImageUrl('p47'),
    stock: 50,
    description: 'Biskuit kelapa renyah yang lezat dicelup bersama teh hangat.',
    tier: 'essential',
    isSubsidized: true
  },

  // ─── MINUMAN (c2) ─────────────────────────────────────
  {
    id: 'p5',
    name: 'Teh Pucuk Harum 350ml',
    categoryId: 'c2',
    price: 3500,
    originalPrice: 3500,
    weightOrSize: '350ml',
    // Green tea bottle / jasmine tea bottle
    imageUrl: getProductImageUrl('p5'),
    stock: 200,
    description: 'Teh melati manis menyegarkan.',
    tier: 'premium'
  },
  {
    id: 'p22',
    name: 'Aqua Air Mineral 600ml',
    categoryId: 'c2',
    price: 3200,
    originalPrice: 3200,
    weightOrSize: '600ml',
    // Clear water bottle
    imageUrl: getProductImageUrl('p22'),
    stock: 500,
    description: 'Air mineral murni dari sumber terpilih.',
    tier: 'essential'
  },
  {
    id: 'p23',
    name: 'Pocari Sweat Isotonic',
    categoryId: 'c2',
    price: 8000,
    originalPrice: 8000,
    weightOrSize: '350ml',
    // Sports drink / isotonic drink bottle (blue)
    imageUrl: getProductImageUrl('p23'),
    stock: 120,
    description: 'Minuman isotonik pengganti ion tubuh segar.',
    tier: 'premium'
  },
  {
    id: 'p24',
    name: 'Good Day Cappuccino',
    categoryId: 'c2',
    price: 3500,
    originalPrice: 3500,
    weightOrSize: '25g (sachet)',
    // Coffee sachet packet / instant coffee
    imageUrl: getProductImageUrl('p24'),
    stock: 300,
    description: 'Kopi cappuccino instan aroma harum menggugah selera.',
    tier: 'essential'
  },
  {
    id: 'p25',
    name: 'Floridina Orange',
    categoryId: 'c2',
    price: 5500,
    originalPrice: 5500,
    weightOrSize: '350ml',
    // Orange juice / orange drink bottle
    imageUrl: getProductImageUrl('p25'),
    stock: 80,
    description: 'Minuman rasa jeruk segar dengan buah asli.',
    tier: 'essential'
  },
  {
    id: 'p26',
    name: 'Coca-Cola Can',
    categoryId: 'c2',
    price: 9500,
    originalPrice: 9500,
    weightOrSize: '330ml',
    // Red Coca-Cola can
    imageUrl: getProductImageUrl('p26'),
    stock: 150,
    description: 'Minuman bersoda ikonik menyegarkan haus.',
    tier: 'premium'
  },
  {
    id: 'p27',
    name: 'Susu Kental Manis Frisian Flag',
    categoryId: 'c2',
    price: 14500,
    originalPrice: 14500,
    weightOrSize: '385g',
    // Condensed milk can / sweetened condensed milk
    imageUrl: getProductImageUrl('p27'),
    stock: 65,
    description: 'Susu kental manis creamy untuk minuman dan masakan.',
    tier: 'essential'
  },
  {
    id: 'p28',
    name: 'Es Teh Indonesia',
    categoryId: 'c2',
    price: 6500,
    originalPrice: 6500,
    weightOrSize: '250ml',
    // Iced tea RTD bottle / pouch (different from p5 green tea)
    imageUrl: getProductImageUrl('p28'),
    stock: 90,
    description: 'Minuman teh siap saji manis legit segar.',
    tier: 'essential'
  },
  {
    id: 'p48',
    name: 'Susu Beruang Bear Brand',
    categoryId: 'c2',
    price: 10500,
    originalPrice: 10500,
    weightOrSize: '189ml',
    // Sterilized milk can (silver/white bear brand can)
    imageUrl: getProductImageUrl('p48'),
    stock: 100,
    description: 'Susu steril siap minum yang menyegarkan dan menjaga kondisi tubuh.',
    tier: 'premium'
  },
  {
    id: 'p49',
    name: 'Yakult Minuman Probiotik',
    categoryId: 'c2',
    price: 10000,
    originalPrice: 10000,
    weightOrSize: '5 Botol (325ml)',
    // Yakult small plastic bottles probiotic drink
    imageUrl: getProductImageUrl('p49'),
    stock: 120,
    description: 'Minuman probiotik untuk pencernaan sehat.',
    tier: 'essential'
  },

  // ─── KEBUTUHAN RUMAH (c4) ─────────────────────────────
  {
    id: 'p6',
    name: 'Rinso Anti Noda 700g',
    categoryId: 'c4',
    price: 21000,
    originalPrice: 21000,
    weightOrSize: '700g',
    // Laundry detergent bottle
    imageUrl: getProductImageUrl('p6'),
    stock: 45,
    description: 'Deterjen bubuk pembersih noda membandel.',
    tier: 'essential'
  },
  {
    id: 'p29',
    name: 'Sabun Cuci Piring Sunlight Lemon',
    categoryId: 'c4',
    price: 9500,
    originalPrice: 9500,
    weightOrSize: '755ml',
    // Yellow dish soap bottle
    imageUrl: getProductImageUrl('p29'),
    stock: 70,
    description: 'Sabun cuci piring cair dengan aroma lemon segar.',
    tier: 'essential'
  },
  {
    id: 'p30',
    name: 'Baygon Aerosol Roach & Mosquito',
    categoryId: 'c4',
    price: 28000,
    originalPrice: 28000,
    weightOrSize: '600ml',
    // Spray bottle / insect spray
    imageUrl: getProductImageUrl('p30'),
    stock: 30,
    description: 'Pembasmi serangga ampuh untuk nyamuk dan kecoa.',
    tier: 'essential'
  },
  {
    id: 'p31',
    name: 'Tisu Paseo Soft Pack',
    categoryId: 'c4',
    price: 12500,
    originalPrice: 12500,
    weightOrSize: '250 lembar',
    // Tissue paper box / soft pack
    imageUrl: getProductImageUrl('p31'),
    stock: 100,
    description: 'Tisu wajah lembut dan tebal untuk keluarga.',
    tier: 'essential'
  },
  {
    id: 'p32',
    name: 'Pembersih Lantai Wipol Pinus',
    categoryId: 'c4',
    price: 14500,
    originalPrice: 14500,
    weightOrSize: '780ml',
    // Floor cleaner liquid bottle (green/blue)
    imageUrl: getProductImageUrl('p32'),
    stock: 55,
    description: 'Cairan pembersih lantai aroma pinus menyegarkan.',
    tier: 'essential'
  },
  {
    id: 'p33',
    name: 'Kantong Plastik Kresek Putih',
    categoryId: 'c4',
    price: 5000,
    originalPrice: 5000,
    weightOrSize: '1 pack (isi 50 lembar)',
    // Plastic bags / grocery bags bundle
    imageUrl: getProductImageUrl('p33'),
    stock: 200,
    description: 'Kantong plastik serbaguna untuk belanja sehari-hari.',
    tier: 'essential'
  },
  {
    id: 'p34',
    name: 'Soklin Pewangi Pakaian Soft Pink',
    categoryId: 'c4',
    price: 18000,
    originalPrice: 18000,
    weightOrSize: '900ml',
    // Fabric softener / laundry fragrance bottle (pink)
    imageUrl: getProductImageUrl('p34'),
    stock: 40,
    description: 'Pelembut dan pewangi pakaian aroma bunga yang tahan lama.',
    tier: 'essential'
  },
  {
    id: 'p35',
    name: 'Mama Lemon Cuci Buah & Sayur',
    categoryId: 'c4',
    price: 11000,
    originalPrice: 11000,
    weightOrSize: '400ml',
    // Green dish/fruit soap bottle (different from p29 yellow)
    imageUrl: getProductImageUrl('p35'),
    stock: 60,
    description: 'Sabun cuci khusus buah, sayur, dan peralatan dapur.',
    tier: 'essential'
  },
  {
    id: 'p50',
    name: 'Hit Anti Nyamuk Elektrik Set',
    categoryId: 'c4',
    price: 24000,
    originalPrice: 24000,
    weightOrSize: '1 Set',
    // Household cleaning / repellent bottle
    imageUrl: getProductImageUrl('p50'),
    stock: 35,
    description: 'Solusi bebas nyamuk dengan aroma floral yang nyaman.',
    tier: 'premium'
  },
  {
    id: 'p51',
    name: 'Molto Pewangi Pakaian',
    categoryId: 'c4',
    price: 26500,
    originalPrice: 28000,
    weightOrSize: '820ml',
    // Purple/blue fabric softener bottle (different from p34 pink)
    imageUrl: getProductImageUrl('p51'),
    stock: 45,
    description: 'Pewangi pakaian konsentrat dengan teknologi sekali bilas.',
    tier: 'essential',
    isSubsidized: true
  },

  // ─── PERAWATAN DIRI (c5) ─────────────────────────────
  {
    id: 'p7',
    name: 'Pepsodent Pencegah Gigi Berlubang',
    categoryId: 'c5',
    price: 12500,
    originalPrice: 12500,
    weightOrSize: '190g',
    // Toothpaste tube retail packaging
    imageUrl: getProductImageUrl('p7'),
    stock: 80,
    description: 'Pasta gigi dengan perlindungan gigi berlubang.',
    tier: 'essential'
  },
  {
    id: 'p36',
    name: 'Sabun Lifebuoy Total 10',
    categoryId: 'c5',
    price: 5000,
    originalPrice: 5000,
    weightOrSize: '110g',
    // Red soap bar / bar soap packaging
    imageUrl: getProductImageUrl('p36'),
    stock: 150,
    description: 'Sabun batang dengan 10 manfaat perlindungan kuman.',
    tier: 'essential'
  },
  {
    id: 'p37',
    name: 'Shampoo Clear Men Ice Cool',
    categoryId: 'c5',
    price: 19500,
    originalPrice: 19500,
    weightOrSize: '160ml',
    // Shampoo bottle for men
    imageUrl: getProductImageUrl('p37'),
    stock: 55,
    description: 'Sampo anti ketombe untuk pria dengan sensasi dingin.',
    tier: 'premium'
  },
  {
    id: 'p38',
    name: 'Deodorant Rexona Men',
    categoryId: 'c5',
    price: 24500,
    originalPrice: 24500,
    weightOrSize: '150ml',
    // Deodorant spray can / antiperspirant
    imageUrl: getProductImageUrl('p38'),
    stock: 40,
    description: 'Deodorant spray tahan 48 jam melawan keringat.',
    tier: 'premium'
  },
  {
    id: 'p39',
    name: 'Vaseline Lotion Healthy Bright',
    categoryId: 'c5',
    price: 22000,
    originalPrice: 22000,
    weightOrSize: '200ml',
    // Body lotion bottle / moisturizer
    imageUrl: getProductImageUrl('p39'),
    stock: 65,
    description: 'Losion tubuh pelembab kulit cerah bercahaya.',
    tier: 'premium'
  },
  {
    id: 'p40',
    name: 'Sunblock Nivea Sun Protect',
    categoryId: 'c5',
    price: 35000,
    originalPrice: 35000,
    weightOrSize: '75ml',
    // Sunscreen tube / SPF product
    imageUrl: getProductImageUrl('p40'),
    stock: 30,
    description: 'Pelindung kulit SPF 50 untuk aktivitas luar ruangan.',
    tier: 'premium'
  },
  {
    id: 'p41',
    name: 'Pembalut Charm Extra Dry',
    categoryId: 'c5',
    price: 15500,
    originalPrice: 15500,
    weightOrSize: '16 pads',
    // Sanitary pad packaging
    imageUrl: getProductImageUrl('p41'),
    stock: 85,
    description: 'Pembalut dengan lapisan ekstra kering dan nyaman.',
    tier: 'essential'
  },
  {
    id: 'p42',
    name: 'Masker Wajah Garnier Pure Charcoal',
    categoryId: 'c5',
    price: 29500,
    originalPrice: 29500,
    weightOrSize: '50ml',
    // Face mask / charcoal skincare tube
    imageUrl: getProductImageUrl('p42'),
    stock: 25,
    description: 'Masker arang aktif membersihkan pori-pori wajah.',
    tier: 'premium'
  },
  {
    id: 'p52',
    name: 'Sabun Mandi Cair Biore',
    categoryId: 'c5',
    price: 22000,
    originalPrice: 22000,
    weightOrSize: '450ml',
    // Body wash / shower gel bottle (different from p36 bar soap)
    imageUrl: getProductImageUrl('p52'),
    stock: 65,
    description: 'Sabun mandi cair wangi mewah dan membersihkan menyeluruh.',
    tier: 'essential'
  },
  {
    id: 'p53',
    name: 'Sikat Gigi Pepsodent Soft',
    categoryId: 'c5',
    price: 14000,
    originalPrice: 14000,
    weightOrSize: 'Isi 3 Pcs',
    // Toothbrush / multi-pack toothbrush
    imageUrl: getProductImageUrl('p53'),
    stock: 80,
    description: 'Bulu sikat lembut ampuh membersihkan plak dan sela gigi.',
    tier: 'essential'
  }
];
