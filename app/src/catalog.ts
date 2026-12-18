import { tr } from './hooks/useT'

export const products = [
  { name: tr('菊花清涼茶', '菊花清凉茶', 'Chrysanthemum Cooling Tea'), category: 'tea', image: '/product-chrysanthemum.jpg' },
  { name: tr('温養気血茶', '温养气血茶', 'Warm Nourishing Blood Tea'), category: 'tea', image: '/product-warm-tea.jpg' },
  { name: tr('清潤バランス茶', '清润平衡茶', 'Moisturizing Balance Tea'), category: 'tea', image: '/product-balance-tea.jpg' },
  { name: tr('安心ナイトティー', '安心晚间茶', 'Evening Calm Tea'), category: 'tea', image: '/product-evening-tea.jpg' },
  { name: tr('苡仁軽盈茶', '苡仁轻盈茶', "Job's Tears Light Tea"), category: 'tea', image: '/product-barley-tea.jpg' },
  { name: tr('女性温養入浴パック', '女性温养泡浴包', "Women's Warm Bath Pack"), category: 'bath', image: '/product-women-bath.jpg' },
  { name: tr('ストレス軽減入浴パック', '减压泡浴包', 'Stress-relief Bath Pack'), category: 'bath', image: '/product-relax-bath.jpg' },
  { name: tr('リラックスアロマパック', '舒缓香薰包', 'Relaxing Aroma Pack'), category: 'bath', image: '/product-aroma.jpg' },
  { name: tr('栄養スープパック', '营养汤包', 'Nutritious Soup Pack'), category: 'soup', image: '/product-soup.jpg' },
  { name: tr('灯盞花辛カプセル', '灯盏花辛胶囊', 'Dengzhanhuacin Capsules'), category: 'general', image: '/product-supplement.jpg' },
  { name: tr('日本輸入栄養品', '日本进口营养品', 'Japanese Imported Supplements'), category: 'general', image: '/product-supplement.jpg' },
]
