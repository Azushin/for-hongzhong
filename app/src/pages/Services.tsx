import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Leaf, ArrowRight } from 'lucide-react';
import { useT, tr } from '../hooks/useT';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/*  TRANSLATIONS                                                       */
/* ------------------------------------------------------------------ */

const heroT = {
  label: tr('SERVICES', 'SERVICES', 'SERVICES'),
  title: tr('サービス内容', '服务内容', 'Our Services'),
  subtitle: tr(
    '健康相談から越境医療まで、心身の健康を総合的にサポートします',
    '从健康咨询到跨境医疗，全方位守护您的身心健康',
    'From health consulting to cross-border medical care, we comprehensively support your well-being'
  ),
};

const navTabsT = [
  { id: 'consulting', label: tr('健康相談', '健康咨询', 'Health Consulting') },
  { id: 'lifestyle', label: tr('ライフスタイル', '生活方式', 'Lifestyle') },
  { id: 'wellness', label: tr('温養ケア', '温养调理', 'Wellness') },
  { id: 'products-sales', label: tr('製品販売', '产品销售', 'Products') },
  { id: 'proxy', label: tr('代理購入', '代购服务', 'Proxy Purchase') },
  { id: 'medical', label: tr('越境医療', '跨境医疗', 'Medical') },
  { id: 'travel', label: tr('ウェルネス旅行', '康养旅行', 'Travel') },
  { id: 'management', label: tr('経営管理', '经营管理', 'Management') },
  { id: 'education', label: tr('養生講座', '养生课程', 'Education') },
];

const serviceDetailsT: Record<string, {
  labelZh: ReturnType<typeof tr>;
  description: ReturnType<typeof tr>;
  features: ReturnType<typeof tr>[];
  note?: ReturnType<typeof tr>;
  disclaimer?: ReturnType<typeof tr>;
}> = {
  consulting: {
    labelZh: tr('健康相談サービス', '健康咨询服务', 'Health Consulting Services'),
    description: tr(
      '専門的な健康相談サービスを提供し、お客様が自身の健康状態を包括的に理解し、科学的な健康管理戦略を策定できるようお手伝いします。',
      '提供专业的健康咨询服务，帮助客户全面了解自身健康状况，制定科学的健康管理策略。',
      'We provide professional health consulting services to help clients fully understand their health status and develop scientific health management strategies.'
    ),
    features: [
      tr('健康診断の方案提案', '健康体检的方案建议', 'Health checkup plan recommendations'),
      tr('既往健康状況の分析と注意点の提案', '既往健康情况的分析和关注要点建议', 'Analysis of past health conditions and key points of concern'),
      tr('特定の健康状態に対する管理方案の策定', '针对特定健康情况的健康管理方案制定', 'Customized health management plans for specific conditions'),
    ],
  },
  lifestyle: {
    labelZh: tr('ライフスタイル指導', '生活方式指导', 'Lifestyle Guidance'),
    description: tr(
      '様々な健康問題に対し、科学的なライフスタイルの計画と指導を提供し、お客様が健康的な日常生活習慣を身に付けられるよう支援します。',
      '针对各类健康问题，提供科学的生活方式规划与指导，帮助客户建立健康的日常生活习惯。',
      'We provide scientific lifestyle planning and guidance for various health issues, helping clients build healthy daily habits.'
    ),
    features: [
      tr('高血圧、糖尿病、高脂血症などのライフスタイル計画', '高血压、糖尿病、高脂血症等健康问题的生活方式规划', 'Lifestyle planning for hypertension, diabetes, hyperlipidemia, etc.'),
      tr('不妊、習慣性流産、産後回復の体質改善方案', '不孕、习惯性流产、产后恢复的身体调理方案', 'Body conditioning plans for infertility, habitual miscarriage, postpartum recovery'),
      tr('仕事のストレスが大きい方の精神リラックスケア', '工作压力大的精神舒缓调理', 'Mental relaxation for those with high work stress'),
      tr('筋肉疲労の緩和ケア', '肌肉疲劳的舒缓调理', 'Muscle fatigue relief'),
    ],
  },
  wellness: {
    labelZh: tr('温養ケア体験', '温养调理体验', 'Wellness Experience'),
    description: tr(
      '伝統的な温養ケア方法を通じて、身体のバランスを回復し、全体的な健康状態を向上させます。',
      '通过传统的温养调理方法，帮助身体恢复平衡，提升整体健康状态。',
      'Through traditional wellness methods, we help restore body balance and improve overall health.'
    ),
    features: [
      tr('養生茶体験', '养生茶饮体验', 'Wellness tea experience'),
      tr('ハーブ足浴体験', '草本泡脚体验', 'Herbal foot soak experience'),
      tr('ハーブ食事アドバイス（薬膳指導）', '草本饮食辅助指导（药膳指导）', 'Herbal dietary guidance (medicinal cuisine)'),
      tr('季節の養生指導', '季节性养生指导', 'Seasonal wellness guidance'),
    ],
  },
  'products-sales': {
    labelZh: tr('高品質養生製品の販売', '高品质养生产品销售', 'Premium Product Sales'),
    description: tr(
      '世界中から厳選した優れた養生食品と健康製品を、安全で効果的な選択としてお客様に提供します。',
      '严选全球优质养生食品和健康产品，为客户提供安全、有效的健康食品选择。',
      'We carefully select premium wellness foods and health products from around the world, offering safe and effective choices.'
    ),
    features: [
      tr('特製菊花清涼茶', '特制菊花清凉茶', 'Special Chrysanthemum Cooling Tea'),
      tr('温養気血茶', '温养气血茶', 'Warm Nourishing Blood Tea'),
      tr('清潤バランス茶', '清润平衡茶', 'Moisturizing Balance Tea'),
      tr('安心ナイトティー', '安心晚间茶', 'Evening Calm Tea'),
      tr('苡仁軽盈茶', '苡仁轻盈茶', "Job's Tears Light Tea"),
      tr('女性温養入浴パック', '女性温养泡浴包', "Women's Warm Bath Pack"),
      tr('ストレス軽減入浴パック', '减压泡浴包', 'Stress-relief Bath Pack'),
      tr('リラックスアロマパック', '舒缓香薰包', 'Relaxing Aroma Pack'),
      tr('栄養スープパック', '营养汤包', 'Nutritious Soup Pack'),
    ],
  },
  proxy: {
    labelZh: tr('日本製品代理購入', '日本产品代购', 'Japan Proxy Purchase'),
    description: tr(
      'お客様に日本の優れた栄養補助食品、健康製品、小型家庭用医療機器の代理購入サービスを提供します。',
      '为客户提供日本优质营养辅助品、保健产品和小型家用医疗设备的代购服务。',
      'We provide proxy purchase services for Japanese nutritional supplements, health products, and small home medical devices.'
    ),
    features: [
      tr('日本の各種栄養補助食品', '日本各种营养辅助品', 'Various Japanese nutritional supplements'),
      tr('健康製品', '保健产品', 'Health products'),
      tr('小型家庭用医療機器・器具', '小型家用医疗设备和器械', 'Small home medical devices and equipment'),
    ],
    note: tr(
      'すべての代理購入製品は日本の正規ルートで調達され、品質と安全性が確保されています。',
      '所有代购产品均为日本正规渠道采购，确保品质与安全。',
      'All proxy purchase products are sourced through legitimate Japanese channels, ensuring quality and safety.'
    ),
  },
  medical: {
    labelZh: tr('越境高度医療サービス', '跨境高端医疗服务', 'Cross-border Medical Services'),
    description: tr(
      '法規で許可された範囲内で越境高度医療仲介サービスを展開し、お客様に国際的な先進医療リソースの接続を提供します。',
      '开展法规允许的跨境高端医疗中介服务，为客户提供国际先进医疗资源的对接。',
      'We provide cross-border premium medical intermediary services within legally permitted scope, connecting clients to international advanced medical resources.'
    ),
    features: [
      tr('越境健康診断', '跨境健康体检', 'Cross-border health checkups'),
      tr('生殖補助医療', '人工生殖辅助', 'Assisted reproductive medicine'),
      tr('幹細胞治療', '干细胞治疗', 'Stem cell therapy'),
      tr('中性子治療', '癌症中子治疗', 'Neutron therapy'),
    ],
    disclaimer: tr(
      '※上記サービスはすべて法規で許可された範囲内の仲介サービスであり、具体的な医療方案は専門医による評価が必要です。',
      '* 以上服务均为法规允许范围内的中介服务，具体医疗方案需经专业医生评估。',
      '* All services are intermediary services within legally permitted scope; specific medical plans require professional doctor evaluation.'
    ),
  },
  travel: {
    labelZh: tr('海外ウェルネス旅行', '境外康养旅行', 'Wellness Travel'),
    description: tr(
      '適正な旅行会社と提携し、海外での短期滞在型温養・ウェルネス旅行を展開し、同行する健康サービス指導を提供します。',
      '与合规旅行社合作，开展境外短期特定温养、康养旅行，提供随行健康服务指导。',
      'We partner with compliant travel agencies to offer overseas short-term wellness trips, providing on-site health service guidance.'
    ),
    features: [
      tr('海外短期滞在型温養旅行', '境外短期特定温养旅行', 'Overseas short-term wellness travel'),
      tr('ウェルネス旅行の企画', '康养旅行规划', 'Wellness travel planning'),
      tr('同行健康サービス指導', '随行健康服务指导', 'On-site health service guidance'),
      tr('パーソナライズされた旅行健康方案', '个性化旅行健康方案', 'Personalized travel health plans'),
    ],
  },
  management: {
    labelZh: tr('経営管理コンサルティング', '经营管理咨询', 'Management Consulting'),
    description: tr(
      '全方位の経営管理コンサルティングサービスを提供し、健康関連企業の創業から成長までの各段階をサポートします。',
      '提供全方位的经营管理咨询服务，助力健康相关企业从创立到发展的各个阶段。',
      'We provide comprehensive management consulting services to support health-related enterprises from establishment to growth.'
    ),
    features: [
      tr('会社設立コンサルティング', '公司设立咨询', 'Company establishment consulting'),
      tr('命名とブランド企画', '取名与品牌策划', 'Naming and brand planning'),
      tr('立地選定と環境配置', '场地选址与环境布置', 'Site selection and environment setup'),
      tr('開業企画', '开业规划', 'Opening planning'),
      tr('経営戦略企画', '经营战略规划', 'Business strategy planning'),
      tr('市場分析', '市场分析', 'Market analysis'),
      tr('パートナー分析', '合作方分析', 'Partner analysis'),
    ],
  },
  education: {
    labelZh: tr('健康教育・養生講座', '健康教育与养生课程', 'Health Education Courses'),
    description: tr(
      '体系的な健康教育と養生講座を提供し、お客様が科学的な健康知識体系とセルフケア能力を身に付けられるよう支援します。',
      '提供系统的健康教育和养生课程，帮助客户建立科学的健康知识体系和自我调理能力。',
      'We provide systematic health education and wellness courses, helping clients build scientific health knowledge and self-care abilities.'
    ),
    features: [
      tr('健康教育講座', '健康教育讲座', 'Health education lectures'),
      tr('養生理論コース', '养生理论课程', 'Wellness theory courses'),
      tr('実践指導', '实践操作指导', 'Practical operation guidance'),
      tr('パーソナライズされた学習方案', '个性化学习方案', 'Personalized learning plans'),
    ],
  },
};

const ctaT = {
  headline: tr(
    'あなただけの健康方案をご提案します',
    '让我们为您量身定制健康方案',
    'Let Us Create Your Personalized Health Plan'
  ),
  body: tr(
    'どのような健康サービスが必要であっても、鴻衷は専門性と誠意をもってサポートいたします。',
    '无论您需要哪方面的健康服务，鸿衷都将以专业和真诚为您提供支持。',
    'No matter what health services you need, Hongzhong will support you with professionalism and sincerity.'
  ),
  button: tr('お問い合わせ', '联系我们', 'Contact Us'),
};

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

interface ServiceCategory {
  id: string;
  number: string;
  labelEn: string;
  image: string;
}

const serviceCategories: ServiceCategory[] = [
  { id: 'consulting', number: '01', labelEn: 'HEALTH CONSULTING', image: '/service-consulting.jpg' },
  { id: 'lifestyle', number: '02', labelEn: 'LIFESTYLE GUIDANCE', image: '/service-lifestyle.jpg' },
  { id: 'wellness', number: '03', labelEn: 'WELLNESS EXPERIENCE', image: '/service-wellness.jpg' },
  { id: 'products-sales', number: '04', labelEn: 'PREMIUM PRODUCTS', image: '/product-chrysanthemum.jpg' },
  { id: 'proxy', number: '05', labelEn: 'JAPAN PROXY SERVICE', image: '/product-supplement.jpg' },
  { id: 'medical', number: '06', labelEn: 'CROSS-BORDER MEDICAL', image: '/service-consulting.jpg' },
  { id: 'travel', number: '07', labelEn: 'WELLNESS TRAVEL', image: '/service-travel.jpg' },
  { id: 'management', number: '08', labelEn: 'MANAGEMENT CONSULTING', image: '/service-education.jpg' },
  { id: 'education', number: '09', labelEn: 'HEALTH EDUCATION', image: '/service-education.jpg' },
];

/* ------------------------------------------------------------------ */
/*  HELPER: prefers-reduced-motion                                     */
/* ------------------------------------------------------------------ */

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return reduced;
}

/* ------------------------------------------------------------------ */
/*  SERVICES PAGE                                                      */
/* ------------------------------------------------------------------ */

export default function Services() {
  const t = useT();
  const reducedMotion = useReducedMotion();

  /* Refs */
  const heroRef = useRef<HTMLDivElement>(null);
  const heroLabelRef = useRef<HTMLSpanElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroSubtitleRef = useRef<HTMLParagraphElement>(null);

  const stickyNavRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const ctaRef = useRef<HTMLDivElement>(null);
  const ctaHeadlineRef = useRef<HTMLHeadingElement>(null);
  const ctaBodyRef = useRef<HTMLParagraphElement>(null);
  const ctaBtnRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState(navTabsT[0].id);
  const [navVisible, setNavVisible] = useState(false);

  /* Set section ref */
  const setSectionRef = useCallback(
    (id: string) => (el: HTMLDivElement | null) => {
      sectionRefs.current[id] = el;
    },
    []
  );

  /* ------------------------- GSAP Animations ----------------------- */

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      /* --- Hero entrance --- */
      const heroTl = gsap.timeline({ delay: 0.2 });
      heroTl
        .fromTo(
          heroLabelRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }
        )
        .fromTo(
          heroTitleRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
          '-=0.4'
        )
        .fromTo(
          heroSubtitleRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
          '-=0.4'
        );

      /* --- Sticky nav appear --- */
      gsap.fromTo(
        stickyNavRef.current,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'bottom top',
            toggleActions: 'play none none reverse',
          },
        }
      );

      /* --- Section scroll triggers --- */
      serviceCategories.forEach((cat, index) => {
        const section = sectionRefs.current[cat.id];
        if (!section) return;

        const isEven = index % 2 === 1; // 0-based: odd indices = even numbers (02, 04...)
        const textCol = section.querySelector('.service-text-col');
        const imgCol = section.querySelector('.service-img-col');
        const numEl = section.querySelector('.service-number');
        const labelEl = section.querySelector('.service-label');
        const titleEl = section.querySelector('.service-title');
        const descEl = section.querySelector('.service-desc');
        const featureEls = section.querySelectorAll('.service-feature');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        });

        // Number fade
        if (numEl) {
          tl.fromTo(numEl, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0);
        }

        // Label fade up
        if (labelEl) {
          tl.fromTo(
            labelEl,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            0.1
          );
        }

        // Title fade up
        if (titleEl) {
          tl.fromTo(
            titleEl,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' },
            0.2
          );
        }

        // Description fade up
        if (descEl) {
          tl.fromTo(
            descEl,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            0.35
          );
        }

        // Features stagger
        if (featureEls.length) {
          tl.fromTo(
            featureEls,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.1,
              ease: 'power2.out',
            },
            0.45
          );
        }

        // Image slide
        if (imgCol) {
          const imgX = isEven ? -60 : 60;
          tl.fromTo(
            imgCol,
            { opacity: 0, x: imgX },
            { opacity: 1, x: 0, duration: 0.9, ease: 'power2.out' },
            0.2
          );
        }

        // Text column slide
        if (textCol) {
          const textX = isEven ? 60 : -60;
          tl.fromTo(
            textCol,
            { opacity: 0, x: textX },
            { opacity: 1, x: 0, duration: 0.9, ease: 'power2.out' },
            0.2
          );
        }
      });

      /* --- CTA section --- */
      const ctaTl = gsap.timeline({
        scrollTrigger: {
          trigger: ctaRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
      ctaTl
        .fromTo(
          ctaHeadlineRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
        )
        .fromTo(
          ctaBodyRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          ctaBtnRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.3'
        );
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  /* ------------------------- Scroll spy ---------------------------- */

  useEffect(() => {
    const handleScroll = () => {
      /* Nav visibility */
      const heroBottom = heroRef.current?.getBoundingClientRect().bottom ?? 0;
      setNavVisible(heroBottom <= 72);

      /* Active section detection */
      let current = navTabsT[0].id;
      for (const tab of navTabsT) {
        const section = sectionRefs.current[tab.id];
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= 140) {
            current = tab.id;
          }
        }
      }
      setActiveTab(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /* ------------------------- Handlers ------------------------------ */

  const scrollToSection = (id: string) => {
    const section = sectionRefs.current[id];
    if (section) {
      const y = section.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  /* ------------------------- Render -------------------------------- */

  return (
    <div className="min-h-[100dvh]">
      {/* Hide scrollbar for sticky nav (cross-browser) */}
      <style>{`
        nav[style*="scrollbarWidth"]::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* ============ HERO ============ */}
      <section
        ref={heroRef}
        className="relative flex items-center justify-center overflow-hidden"
        style={{ height: '45vh', minHeight: '320px' }}
      >
        {/* Background */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(/service-wellness.jpg)' }}
        />
        {/* Overlay */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(15,13,10,0.55)' }}
        />

        {/* Content */}
        <div className="relative z-10 text-center px-6">
          <span
            ref={heroLabelRef}
            className="font-noto-sans text-[11px] font-medium tracking-[0.15em] text-warm-gold uppercase block"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {t(heroT.label)}
          </span>
          <h1
            ref={heroTitleRef}
            className="font-noto-serif text-parchment mt-4 text-[32px] sm:text-[40px] lg:text-[48px] font-normal leading-[1.2] tracking-[0.06em]"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {t(heroT.title)}
          </h1>
          <p
            ref={heroSubtitleRef}
            className="font-noto-sans text-parchment/60 mt-4 text-[15px] lg:text-[16px] font-normal leading-[1.8] tracking-[0.02em] max-w-xl mx-auto"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {t(heroT.subtitle)}
          </p>
        </div>
      </section>

      {/* ============ STICKY NAV ============ */}
      <div
        ref={stickyNavRef}
        className="sticky top-[72px] z-40 transition-opacity duration-300"
        style={{
          opacity: navVisible || reducedMotion ? 1 : 0,
          pointerEvents: navVisible || reducedMotion ? 'auto' : 'none',
        }}
      >
        <div className="bg-parchment/95 backdrop-blur-md border-b border-stone-custom/50">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              className="flex items-center gap-4 sm:gap-6 overflow-x-auto py-4"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {navTabsT.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => scrollToSection(tab.id)}
                  className={`
                    relative whitespace-nowrap font-noto-sans text-[11px] sm:text-[12px] font-medium
                    tracking-[0.05em] pb-2 transition-colors duration-300 flex-shrink-0
                    ${
                      activeTab === tab.id
                        ? 'text-ink'
                        : 'text-warm-gray hover:text-ink'
                    }
                  `}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
                >
                  {t(tab.label)}
                  {/* Active indicator */}
                  <span
                    className={`
                      absolute bottom-0 left-0 right-0 h-[2px] bg-warm-gold
                      transition-transform duration-300
                      ${activeTab === tab.id ? 'scale-x-100' : 'scale-x-0'}
                    `}
                    style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
                  />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* ============ SERVICE CATEGORIES ============ */}
      {serviceCategories.map((cat, index) => {
        const isEven = index % 2 === 1;
        const bgClass = index % 2 === 0 ? 'bg-parchment' : 'bg-white';
        const detail = serviceDetailsT[cat.id];

        return (
          <section
            key={cat.id}
            id={cat.id}
            ref={setSectionRef(cat.id)}
            className={`${bgClass} py-16 sm:py-20 lg:py-24`}
          >
            <div className="max-w-[1200px] mx-auto px-6 sm:px-8 lg:px-12">
              <div
                className={`
                  flex flex-col gap-10 lg:gap-16 items-center
                  ${isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'}
                `}
              >
                {/* Text Column */}
                <div className="service-text-col flex-1 lg:w-[60%] relative">
                  {/* Decorative Number */}
                  <span
                    className="service-number absolute -top-8 left-0 font-noto-serif text-[56px] sm:text-[72px] font-light leading-none tracking-[0.08em] pointer-events-none select-none"
                    style={{ color: 'rgba(196,163,90,0.15)' }}
                  >
                    {cat.number}
                  </span>

                  {/* Label */}
                  <span className="service-label relative font-noto-sans text-[11px] font-medium tracking-[0.15em] text-warm-gold uppercase block mb-3">
                    {cat.labelEn}
                  </span>

                  {/* Title */}
                  <h2 className="service-title font-noto-serif text-[26px] sm:text-[32px] lg:text-[36px] font-medium text-ink leading-[1.3] tracking-[0.04em]">
                    {t(detail.labelZh)}
                  </h2>

                  {/* Description */}
                  <p className="service-desc font-noto-sans text-warm-gray text-[14px] sm:text-[15px] lg:text-[16px] font-normal leading-[1.8] tracking-[0.02em] mt-4">
                    {t(detail.description)}
                  </p>

                  {/* Features */}
                  <ul className="mt-6 space-y-3">
                    {detail.features.map((feature, fIndex) => (
                      <li
                        key={fIndex}
                        className="service-feature flex items-start gap-3"
                      >
                        <Leaf
                          className="w-4 h-4 text-sage flex-shrink-0 mt-1"
                          strokeWidth={1.5}
                        />
                        <span className="font-noto-sans text-warm-gray text-[14px] sm:text-[15px] font-normal leading-[1.7] tracking-[0.01em]">
                          {t(feature)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Note (if any) */}
                  {detail.note && (
                    <p className="service-note mt-4 font-noto-sans text-sage text-[13px] font-normal leading-[1.7] tracking-[0.01em]">
                      {t(detail.note)}
                    </p>
                  )}

                  {/* Disclaimer (if any) */}
                  {detail.disclaimer && (
                    <p className="service-disclaimer mt-4 font-noto-sans text-tea-brown text-[12px] font-light leading-[1.6] tracking-[0.05em]">
                      {t(detail.disclaimer)}
                    </p>
                  )}
                </div>

                {/* Image Column */}
                <div className="service-img-col flex-1 lg:w-[40%] w-full">
                  <div className="overflow-hidden rounded-lg shadow-elevated">
                    <img
                      src={cat.image}
                      alt={t(detail.labelZh)}
                      className="w-full h-auto object-cover aspect-[4/3]"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* ============ CTA ============ */}
      <section ref={ctaRef} className="bg-deep-ink py-16 sm:py-20 lg:py-24">
        <div className="max-w-[800px] mx-auto px-6 text-center">
          <h2
            ref={ctaHeadlineRef}
            className="font-noto-serif text-parchment text-[22px] sm:text-[26px] lg:text-[28px] font-medium leading-[1.35] tracking-[0.03em]"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {t(ctaT.headline)}
          </h2>
          <p
            ref={ctaBodyRef}
            className="font-noto-sans text-parchment/60 text-[15px] lg:text-[16px] font-normal leading-[1.8] tracking-[0.02em] mt-4"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            {t(ctaT.body)}
          </p>
          <div
            ref={ctaBtnRef}
            className="mt-8"
            style={{ opacity: reducedMotion ? 1 : 0 }}
          >
            <Link
              to="/contact"
              className="
                inline-flex items-center gap-2 font-noto-sans text-[14px] font-medium
                tracking-[0.08em] text-deep-ink bg-warm-gold rounded-full
                px-8 py-4 transition-all duration-300
                hover:brightness-110 hover:-translate-y-0.5
              "
            >
              {t(ctaT.button)}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
