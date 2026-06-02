import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router';
import { Leaf, ArrowRight } from 'lucide-react';
import { useT, tr } from '../hooks/useT';

/* ────────────────────────────────
   Translations
   ──────────────────────────────── */

const heroT = {
  label: tr('PRODUCTS', 'PRODUCTS', 'PRODUCTS'),
  title: tr('商品展示', '商品展示', 'Our Products'),
  subtitle: tr(
    '厳選された優れた原料、受け継がれる職人の技、あなたの健康のために',
    '严选优质原料，传承匠心工艺，只为您的健康',
    'Carefully selected premium ingredients, inherited craftsmanship, all for your health'
  ),
};

const filtersT = [
  { key: 'all', label: tr('すべて', '全部', 'All') },
  { key: 'tea', label: tr('養生茶', '养生茶饮', 'Wellness Tea') },
  { key: 'bath', label: tr('ハーブ入浴', '草本泡浴', 'Herbal Bath') },
  { key: 'soup', label: tr('栄養スープ', '营养汤包', 'Nutritious Soup') },
  { key: 'general', label: tr('健康食品', '健康食品', 'Health Food') },
];

const productsT = [
  {
    id: 1,
    name: tr('菊花清涼茶', '菊花清凉茶', 'Chrysanthemum Cooling Tea'),
    description: tr(
      '厳選された杭白菊を使用、熱を清め火を下げ、夏季の飲用に適しています。',
      '精选杭白菊，清热降火，适合夏季饮用。',
      'Selected Hangzhou white chrysanthemum, clears heat and reduces fire, ideal for summer.'
    ),
    category: 'tea',
    categoryLabel: tr('養生茶', '养生茶饮', 'Wellness Tea'),
    image: '/product-chrysanthemum.jpg',
    badge: tr('輸入予定', '拟进口', 'Import Planned'),
    badgeType: 'import' as const,
  },
  {
    id: 2,
    name: tr('温養気血茶', '温养气血茶', 'Warm Nourishing Blood Tea'),
    description: tr(
      '気血を温め補い、虚冷体質を调理し、冷え性を改善します。',
      '温补气血，调理虚寒体质，改善手脚冰凉。',
      'Warms and nourishes blood and qi, regulates cold constitution, improves cold hands and feet.'
    ),
    category: 'tea',
    categoryLabel: tr('養生茶', '养生茶饮', 'Wellness Tea'),
    image: '/product-warm-tea.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 3,
    name: tr('清潤バランス茶', '清润平衡茶', 'Moisturizing Balance Tea'),
    description: tr(
      '陰を潤し燥を取り除き、体内の陰陽をバランスさせ、季節の変わり目の调理に適しています。',
      '滋阴润燥，平衡体内阴阳，适合换季调理。',
      'Nourishes yin and moistens dryness, balances yin and yang in the body, ideal for seasonal transitions.'
    ),
    category: 'tea',
    categoryLabel: tr('養生茶', '养生茶饮', 'Wellness Tea'),
    image: '/product-balance-tea.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 4,
    name: tr('安心ナイトティー', '安心晚间茶', 'Evening Calm Tea'),
    description: tr(
      '精神を安定させ睡眠を助け、緊張した情緒を和らげ、睡眠の質を改善します。',
      '安神助眠，舒缓紧张情绪，改善睡眠质量。',
      'Calms the mind and aids sleep, relieves tension and anxiety, improves sleep quality.'
    ),
    category: 'tea',
    categoryLabel: tr('養生茶', '养生茶饮', 'Wellness Tea'),
    image: '/product-evening-tea.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 5,
    name: tr('苡仁軽盈茶', '苡仁轻盈茶', "Job's Tears Light Tea"),
    description: tr(
      '利水消腫、軽体排毒、湿気が多い方に適しています。',
      '利水消肿，轻体排毒，适合湿气重的人群。',
      'Promotes diuresis and reduces swelling, lightens the body and detoxifies, suitable for those with excess dampness.'
    ),
    category: 'tea',
    categoryLabel: tr('養生茶', '养生茶饮', 'Wellness Tea'),
    image: '/product-barley-tea.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 6,
    name: tr('女性温養入浴パック', '女性温养泡浴包', "Women's Warm Bath Pack"),
    description: tr(
      '玫瑰、当归などの厳選ハーブを使用し、女性の身体を温養します。',
      '精选玫瑰、当归等草本，温养女性身体。',
      'Uses carefully selected herbs like rose and angelica sinensis to warm and nourish the female body.'
    ),
    category: 'bath',
    categoryLabel: tr('ハーブ入浴', '草本泡浴', 'Herbal Bath'),
    image: '/product-women-bath.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 7,
    name: tr('ストレス軽減入浴パック', '减压泡浴包', 'Stress-relief Bath Pack'),
    description: tr(
      'ラベンダー、カモミール配方で、ストレスを和らげ、心身をリラックスさせます。',
      '薰衣草、洋甘菊配方，舒缓压力，放松身心。',
      'Lavender and chamomile formula, relieves stress and relaxes the body and mind.'
    ),
    category: 'bath',
    categoryLabel: tr('ハーブ入浴', '草本泡浴', 'Herbal Bath'),
    image: '/product-relax-bath.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 8,
    name: tr('リラックスアロマパック', '舒缓香薰包', 'Relaxing Aroma Pack'),
    description: tr(
      '天然ハーブのアロマで、空気を浄化し、情緒を安抚します。',
      '天然草本香薰，净化空气，安抚情绪。',
      'Natural herbal aroma, purifies the air and soothes emotions.'
    ),
    category: 'bath',
    categoryLabel: tr('ハーブ入浴', '草本泡浴', 'Herbal Bath'),
    image: '/product-aroma.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 9,
    name: tr('栄養スープパック', '营养汤包', 'Nutritious Soup Pack'),
    description: tr(
      '多種の滋養食材を組み合わせ、簡単に煮られ、栄養満点で美味しいです。',
      '多种滋补食材搭配，简单易煮，营养美味。',
      'A variety of nourishing ingredients, easy to cook, nutritious and delicious.'
    ),
    category: 'soup',
    categoryLabel: tr('栄養スープ', '营养汤包', 'Nutritious Soup'),
    image: '/product-soup.jpg',
    badge: tr('輸入予定', '拟进口', 'Import Planned'),
    badgeType: 'import' as const,
  },
  {
    id: 10,
    name: tr('灯盞花辛カプセル', '灯盏花辛胶囊', 'Dengzhanhuacin Capsules'),
    description: tr(
      '心血管の健康維持をサポートし、科学的な配方で品質を保証します。',
      '辅助维护心血管健康，科学配方，品质保证。',
      'Supports cardiovascular health maintenance, scientifically formulated with guaranteed quality.'
    ),
    category: 'general',
    categoryLabel: tr('健康食品', '健康食品', 'Health Food'),
    image: '/product-supplement.jpg',
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    badgeType: 'oem' as const,
  },
  {
    id: 11,
    name: tr('日本輸入栄養品', '日本进口营养品', 'Japanese Imported Supplements'),
    description: tr(
      '日本から直輸入した高品質な栄養補助食品です。',
      '从日本直接进口的高品质营养辅助食品。',
      'High-quality nutritional supplements directly imported from Japan.'
    ),
    category: 'general',
    categoryLabel: tr('健康食品', '健康食品', 'Health Food'),
    image: '/product-supplement.jpg',
    badge: tr('輸入予定', '拟进口', 'Import Planned'),
    badgeType: 'import' as const,
  },
];

const emptyStateT = {
  title: tr('このカテゴリにはまだ商品がありません', '该分类暂无产品', 'No Products in This Category'),
  subtitle: tr(
    '他のカテゴリをご覧いただくか、詳細はお問い合わせください',
    '请查看其他分类或联系了解更多',
    'Please check other categories or contact us for more information'
  ),
};

const ctaT = {
  title: tr('商品についてのお問い合わせ', '对产品感兴趣？', 'Interested in Our Products?'),
  body: tr(
    '価格、仕様、ご注文方法などについては、お気軽にお問い合わせください。',
    '如需了解产品价格、规格或订购方式，欢迎随时与我们联系。',
    'For pricing, specifications, or ordering information, please feel free to contact us.'
  ),
  button: tr('商品を問い合わせる', '咨询产品', 'Inquire About Products'),
};

const productNotesT = {
  import: {
    badge: tr('輸入予定', '拟进口', 'Import Planned'),
    description: tr(
      '正規輸入ルートでまもなく販売開始予定の製品です。ご期待ください。',
      '即将通过正规进口渠道引进的产品，敬请期待。',
      'Products that will soon be available through official import channels. Stay tuned.'
    ),
  },
  oem: {
    badge: tr('OEM生産', 'OEM生产', 'OEM Production'),
    description: tr(
      '鴻衷が専門メーカーに依頼し、当社の配方と基準で生産した製品です。',
      '由鸿衷委托专业厂商按照我们的配方和标准生产的产品。',
      'Products manufactured by professional vendors according to our formulas and standards.'
    ),
  },
};

/* ────────────────────────────────
   Types
   ──────────────────────────────── */
interface Product {
  id: number;
  name: ReturnType<typeof tr>;
  description: ReturnType<typeof tr>;
  category: string;
  categoryLabel: ReturnType<typeof tr>;
  image: string;
  badge: ReturnType<typeof tr>;
  badgeType: 'import' | 'oem';
}

interface FilterCategory {
  key: string;
  label: ReturnType<typeof tr>;
}

/* ────────────────────────────────
   Data
   ──────────────────────────────── */
const filters: FilterCategory[] = filtersT;

const products: Product[] = productsT;

/* ────────────────────────────────
   Animation variants
   ──────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.25 },
  },
};

/* ────────────────────────────────
   Scroll-triggered wrapper (Framer Motion)
   ──────────────────────────────── */
function ScrollReveal({
  children,
  className = '',
  delay = 0,
  variants = fadeUp,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variants?: typeof fadeUp;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={variants}
      transition={{
        duration: 0.8,
        delay,
        ease: [0, 0, 0.2, 1] as [number, number, number, number],
      }}
    >
      {children}
    </motion.div>
  );
}

/* ────────────────────────────────
   Product Card
   ──────────────────────────────── */
function ProductCard({ product }: { product: Product }) {
  const t = useT();
  return (
    <motion.div
      layout
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
      className="group cursor-pointer overflow-hidden rounded-lg border border-stone-custom/30 bg-white shadow-none transition-shadow duration-300 hover:shadow-hover"
      whileTap={{ scale: 0.98 }}
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={product.image}
          alt={t(product.name)}
          className="h-full w-full object-cover transition-transform duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-[1.05]"
          loading="lazy"
        />
        {/* Badge */}
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 font-noto-sans text-[10px] font-medium tracking-[0.15em] transition-transform duration-300 group-hover:scale-105 ${
            product.badgeType === 'import'
              ? 'bg-sage text-white'
              : 'bg-warm-gold text-deep-ink'
          }`}
        >
          {t(product.badge)}
        </span>
      </div>

      {/* Text area */}
      <div className="p-5">
        <h4 className="font-noto-serif text-lg font-medium leading-[1.35] tracking-[0.03em] text-ink">
          {t(product.name)}
        </h4>
        <p className="mb-3 mt-2 line-clamp-2 font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray">
          {t(product.description)}
        </p>
        <span className="font-noto-sans text-xs tracking-[0.05em] text-warm-gold">
          {t(product.categoryLabel)}
        </span>
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────
   Main Page Component
   ──────────────────────────────── */
export default function Products() {
  const t = useT();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProducts = useCallback(
    (category: string) =>
      category === 'all' ? products : products.filter((p) => p.category === category),
    []
  );

  const currentProducts = filteredProducts(activeFilter);

  return (
    <div className="min-h-[100dvh]">
      {/* ═══════════ Hero ═══════════ */}
      <section className="relative flex h-[40vh] min-h-[300px] items-center justify-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="/product-warm-tea.jpg"
            alt=""
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-deep-ink/50" />
        </div>

        {/* Content */}
        <div className="relative z-10 px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] as [number, number, number, number] }}
            className="font-noto-sans text-xs font-medium uppercase tracking-[0.15em] text-warm-gold"
          >
            {t(heroT.label)}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.15,
              ease: [0, 0, 0.2, 1] as [number, number, number, number],
            }}
            className="mt-4 font-noto-serif text-4xl font-normal leading-[1.2] tracking-[0.06em] text-parchment lg:text-5xl"
          >
            {t(heroT.title)}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.35,
              ease: [0, 0, 0.2, 1] as [number, number, number, number],
            }}
            className="mt-3 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-parchment/60"
          >
            {t(heroT.subtitle)}
          </motion.p>
        </div>
      </section>

      {/* ═══════════ Filter Bar ═══════════ */}
      <section className="sticky top-0 z-30 border-b border-stone-custom/50 bg-parchment">
        <div className="mx-auto max-w-[1400px] px-6 py-6">
          <motion.div
            className="flex justify-center gap-3 overflow-x-auto pb-1 scrollbar-hide"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.05 } },
            }}
          >
            {filters.map((filter) => {
              const isActive = activeFilter === filter.key;
              return (
                <motion.button
                  key={filter.key}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`shrink-0 rounded-full border px-5 py-2 font-noto-sans text-[13px] font-medium tracking-[0.08em] transition-colors duration-300 ${
                    isActive
                      ? 'border-warm-gold bg-warm-gold text-deep-ink'
                      : 'border-stone-custom bg-transparent text-warm-gray hover:border-warm-gold/50 hover:text-warm-gold'
                  }`}
                >
                  {t(filter.label)}
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ═══════════ Product Grid ═══════════ */}
      <section className="bg-white pb-24 pt-16 lg:pb-32">
        <div className="mx-auto max-w-[1400px] px-6">
          <AnimatePresence mode="wait">
            {currentProducts.length > 0 ? (
              <motion.div
                key={activeFilter}
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-24"
              >
                <Leaf className="mb-4 h-12 w-12 text-warm-gray/40" />
                <h4 className="font-noto-serif text-xl font-medium tracking-[0.03em] text-warm-gray">
                  {t(emptyStateT.title)}
                </h4>
                <p className="mt-2 font-noto-sans text-sm text-warm-gray/70">
                  {t(emptyStateT.subtitle)}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ═══════════ Product Inquiry CTA ═══════════ */}
      <section className="bg-deep-ink py-20 lg:py-24">
        <div className="mx-auto max-w-[800px] px-6 text-center">
          <ScrollReveal>
            <h3 className="font-noto-serif text-2xl font-medium leading-[1.35] tracking-[0.03em] text-parchment">
              {t(ctaT.title)}
            </h3>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="mt-3 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-parchment/60">
              {t(ctaT.body)}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <Link
              to="/contact"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-warm-gold px-8 py-3.5 font-noto-sans text-sm font-medium tracking-[0.08em] text-deep-ink transition-all duration-300 hover:bg-warm-gold/90 hover:shadow-glow-gold"
            >
              {t(ctaT.button)}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════════ Product Notes ═══════════ */}
      <section className="bg-parchment py-12 lg:py-16">
        <div className="mx-auto max-w-[800px] px-6">
          <div className="flex flex-col gap-8 md:flex-row md:gap-12">
            {/* Note 1 - Import */}
            <ScrollReveal delay={0} className="flex-1">
              <div className="flex items-start gap-4">
                <span className="shrink-0 rounded-full bg-sage px-3 py-1 font-noto-sans text-[10px] font-medium uppercase tracking-[0.15em] text-white">
                  {t(productNotesT.import.badge)}
                </span>
                <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray">
                  {t(productNotesT.import.description)}
                </p>
              </div>
            </ScrollReveal>

            {/* Note 2 - OEM */}
            <ScrollReveal delay={0.1} className="flex-1">
              <div className="flex items-start gap-4">
                <span className="shrink-0 rounded-full bg-warm-gold px-3 py-1 font-noto-sans text-[10px] font-medium uppercase tracking-[0.15em] text-deep-ink">
                  {t(productNotesT.oem.badge)}
                </span>
                <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray">
                  {t(productNotesT.oem.description)}
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
