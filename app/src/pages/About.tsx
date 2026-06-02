import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Leaf,
  FlaskConical,
  Heart,
  Shield,
  ArrowRight,
} from "lucide-react";
import { useT, tr } from "../hooks/useT";

gsap.registerPlugin(ScrollTrigger);

/* ─── Module-level translations ─── */
const aboutTrans = {
  heroTitle: tr("鴻衷について", "关于鸿衷", "About Hōngzhōng"),
  heroSubtitle: tr(
    "東西医学の知恵を融合し、科学的で厳正な態度で健康を守る",
    "融合东西方医学智慧，以科学严谨的态度守护健康",
    "Integrating Eastern and Western medical wisdom, safeguarding health with scientific rigor"
  ),

  storyLabel: tr("私たちの物語", "我们的故事", "Our Story"),
  storyHeading1: tr(
    "温養の道で\n健康の基礎を築く",
    "以温养之道\n筑健康之基",
    "Building the Foundation of Health\nThrough Warm Nourishment"
  ),
  storyPara1: tr(
    "鴻衷株式会社は、東西医学の豊富な臨床実践経験を数十年前に積んだ創業者によって設立されました。長年の実践の中で、非薬物自然養生の独自の価値を深く認識してきました——温養を中心に、養生茶、バランス調整、薬草風呂、栄養食事などを組み合わせ、人々の心身の調和と健康的な生活をサポートします。",
    "鸿衷株式会社由一位拥有几十年东西方医学丰富临床实践经验的创始人创立。在长期的实践历程中，深刻领悟到非药物自然养生的独特价值——以温养为核心，结合养生茶饮、平衡调理、泡浴、营养膳食等手段，帮助人们实现身心和谐与健康生活。",
    "Hōngzhōng Co., Ltd. was founded by a founder with decades of rich clinical practice experience in Eastern and Western medicine. Through years of practice, we have deeply recognized the unique value of non-drug natural wellness — with warm nourishment at the core, combining wellness tea, balance conditioning, herbal baths, and nutritional meals to help people achieve harmony of body and mind."
  ),
  storyPara2: tr(
    "健康は幸せな生活と富の礎であると私たちは確信しています。この信念から、鴻衷株式会社は生まれました——健康に注目し、温かい養生を大切にし、科学的で厳正な態度と温かく効果的な方法で、健康生活を追求する一人ひとりに専門的な指導と心のこもったサービスを提供し、より健康で、より幸せで、より活力に満ちた生活を実現できるようお手伝いします。",
    "我们坚信，健康是快乐生活与财富之基石。由此，鸿衷株式会社应运而生——关注健康，温和养生，以科学严谨的态度和温润有效的方式，为每一位追求健康生活的人提供专业指导与贴心服务，助力客户拥有更健康、更快乐、更有活力的生活。",
    "We firmly believe that health is the cornerstone of a happy life and prosperity. Thus, Hōngzhōng was born — focusing on health, embracing gentle wellness, providing professional guidance and heartfelt service to every person pursuing a healthy life with scientific rigor and warm effectiveness."
  ),
  storyHeading2: tr(
    "自然を本とし\n品質を先とする",
    "自然为本\n品质为先",
    "Nature as Foundation\nQuality as Priority"
  ),
  storyPara3: tr(
    "私たちは常に非薬物自然養生の理念を坚持しています。すべての健康プログラムは豊富な実践経験と深い養生知恵に基づいています。伝統的な養生文化の真髄を深く掘り下げ、草本調理、節気養生、食事療養などの東洋の知恵を現代栄養学、運動科学と融合させ、温養を中心に、科学的で温かく効果的な健康管理サービスを提供します。",
    "我们始终坚持非药物自然养生的理念，所有健康方案均建立在丰富的实践经验与深厚的养生智慧之上。深入挖掘传统养生文化的精髓，将草本调理、节气养生、膳食调养等东方智慧与现代营养学、运动科学相结合，以温养为核心，为客户提供科学、温和、有效的健康管理服务。",
    "We always adhere to the philosophy of non-drug natural wellness. All health programs are built on rich practical experience and profound wellness wisdom. We deeply explore the essence of traditional wellness culture, integrating herbal conditioning, seasonal wellness, and dietary nourishment with modern nutrition and exercise science, with warm nourishment at the core."
  ),
  storyPara4: tr(
    "製品の選択において、鴻衷は厳格な品質基準を秉持しています。原料の産地から加工工程、処方開発から最終検査まで、すべての工程が厳重に管理され、お客様に本当に安全で効果的な健康製品を提供することを確保しています。",
    "在产品选择上，鸿衷秉持严苛的品质标准。从原料产地到加工工艺，从配方研发到成品检验，每一个环节都经过严格把控，确保为客户提供真正安全、有效的健康产品。",
    "In product selection, Hōngzhōng upholds strict quality standards. From raw material sourcing to processing, from formula development to final inspection, every step is rigorously controlled to ensure truly safe and effective health products for our clients."
  ),

  founderLabel: tr("創業者", "创始人", "Founder"),
  founderName: tr("創業者", "创始人", "Founder"),
  founderTitle: tr(
    "自然養生・温養調理に専念",
    "专注自然养生・温养调理",
    "Specializing in Natural Wellness · Warm Nourishment"
  ),
  founderBio1: tr(
    "創業者は数十年にわたる東西医学の豊富な臨床実践経験を持ち、長年の養生指導の中で、非薬物自然養生の独自の魅力を深く体得してきました——温養を中心に、養生茶体験、バランス調整、薬草風呂、栄養食事などの温かい手段を通じて、人々の内から外へと生命の活力を引き出すお手伝いをします。",
    "创始人拥有几十年东西方医学的丰富临床实践经验，在长期的养生指导历程中，深刻体悟到非药物自然养生的独特魅力——以温养为核心，通过养生茶饮、平衡调理、泡浴、营养膳食等温和手段，帮助人们由内而外焕发生命活力。",
    "The founder has decades of rich clinical practice experience in Eastern and Western medicine, and through years of wellness guidance, has deeply appreciated the unique charm of non-drug natural wellness — with warm nourishment at the core, helping people radiate vitality from the inside out through wellness tea, balance conditioning, herbal baths, and nutritional meals."
  ),
  founderBio2: tr(
    "「健康は幸せな生活と富の礎である」という信念を持ち、創業者は伝統的な養生知恵と現代の健康科学を融合させ、科学的で体系的、かつパーソナライズされた自然養生方法論を確立しました。健康に注目し、温かい養生を——お客様一人ひとりがより健康で、より幸せで、より活力に満ちた生活を実現できるよう尽力しています。",
    "秉持「健康是快乐生活与财富之基石」的信念，创始人将传统养生智慧与现代健康科学相融合，开创了一套科学、系统、个性化的自然养生方法论。关注健康，温和养生——致力于帮助每一位客户实现更健康、更快乐、更有活力的生活。",
    "Holding the belief that 'health is the cornerstone of a happy life and prosperity,' the founder integrates traditional wellness wisdom with modern health science, creating a scientific, systematic, and personalized natural wellness methodology."
  ),

  philosophyTitle: tr("4大核心理念", "四大核心理念", "Four Core Principles"),

  methodologyTitle: tr("サービスフロー", "我们的服务流程", "Our Service Process"),

  ctaHeading: tr(
    "健康への旅を始める準備はできましたか？",
    "准备好开启您的健康之旅了吗？",
    "Ready to Start Your Health Journey?"
  ),
  ctaSubtext: tr(
    "健康相談でも製品のご案内でも、いつでもプロのサービスをご提供いたします。",
    "无论是健康咨询还是产品了解，我们随时为您提供专业服务。",
    "Whether for health consultation or product information, we are always here to provide professional service."
  ),
  ctaServicesBtn: tr("サービス内容を見る", "了解服务内容", "Explore Our Services"),
  ctaContactBtn: tr("お問い合わせ", "联系我们", "Contact Us"),
};

const philosophyCardsData = [
  {
    icon: FlaskConical,
    title: tr("科学", "科学", "Science"),
    description: tr(
      "すべての健康管理プログラムは厳密な医学理論に基づき、エビデンスに基づく医学の原則に従い、すべての提言に科学的根拠があることを確保しています。",
      "所有健康管理方案均建立在严谨的医学理论基础之上，遵循循证医学原则，确保每一项建议都有科学依据。",
      "All health management programs are built on rigorous medical theory, following evidence-based medicine principles to ensure every recommendation has scientific backing."
    ),
    borderColor: "border-sage",
    hoverColor: "hover:border-sage",
  },
  {
    icon: Shield,
    title: tr("厳正", "严谨", "Rigour"),
    description: tr(
      "あらゆる細部に対して厳正な態度を保ち、健康評価からプログラム立案、製品選定からサービス提供まで、すべてに精益求精の精神を貫いています。",
      "对待每一个细节都保持严谨的态度，从健康评估到方案制定，从产品甄选到服务交付，精益求精。",
      "We maintain a rigorous attitude toward every detail, from health assessment to program development, from product selection to service delivery, constantly striving for excellence."
    ),
    borderColor: "border-tea-brown",
    hoverColor: "hover:border-tea-brown",
  },
  {
    icon: Heart,
    title: tr("温和", "温和", "Gentleness"),
    description: tr(
      "温かく自然な方法で心身を調整し、過激な手段を避け、身体自身のリズムと規律を尊重し、長期的で安定した健康改善を追求します。",
      "以温和自然的方式调理身心，避免激进手段，尊重身体自身的节奏和规律，追求长期稳定的健康改善。",
      "We condition body and mind through warm, natural methods, avoiding aggressive approaches, respecting the body's own rhythm and规律, pursuing long-term stable health improvement."
    ),
    borderColor: "border-warm-gold",
    hoverColor: "hover:border-warm-gold",
  },
  {
    icon: Leaf,
    title: tr("品質", "品质", "Quality"),
    description: tr(
      "世界中の優れた健康製品を厳選し、品質を源頭から管理し、すべての製品が安全で信頼でき、効果が確かであることを確保し、お客様に信頼に値する健康の選択を提供します。",
      "严选全球优质健康产品，从源头把控品质，确保每一份产品都安全可靠、功效确切，为客户提供值得信赖的健康之选。",
      "We carefully select premium health products globally, controlling quality from the source, ensuring every product is safe, reliable, and genuinely effective, providing health choices worthy of our clients' trust."
    ),
    borderColor: "border-moss",
    hoverColor: "hover:border-moss",
  },
];

const stepsData = [
  {
    number: "01",
    title: tr("総合健康評価", "全面健康评估", "Comprehensive Health Assessment"),
    description: tr(
      "詳細な問診と専門的な分析を通じて、お客様の健康状態、生活習慣、既往歴を把握し、完全な健康ファイルを作成します。",
      "通过详细的问诊和专业分析，了解客户的健康状况、生活习惯、既往病史，建立完整的健康档案。",
      "Through detailed consultation and professional analysis, we understand the client's health status, lifestyle habits, and medical history, establishing a complete health profile."
    ),
  },
  {
    number: "02",
    title: tr("パーソナライズドプラン立案", "个性化方案制定", "Personalized Plan Development"),
    description: tr(
      "評価結果に基づき、東西医学理論を融合させ、食事、運動、生活リズム、調理などの多次元にわたる健康管理プログラムをお客様一人ひとりのために立案します。",
      "根据评估结果，结合东西方医学理论，为客户量身定制健康管理方案，涵盖饮食、运动、作息、调理等多个维度。",
      "Based on assessment results, combining Eastern and Western medical theories, we tailor health management programs for each client, covering diet, exercise, daily rhythm, and conditioning."
    ),
  },
  {
    number: "03",
    title: tr("専門的調理の実施", "专业调理实施", "Professional Conditioning Implementation"),
    description: tr(
      "専門家の指導の下で調理プログラムを実行し、養生茶体験、草本風呂、食事指導、生活スタイルの調整などの具体的な調理措置を含みます。",
      "在专业指导下执行调理方案，包括养生茶饮体验、草本泡浴、膳食指导、生活方式调整等具体调理措施。",
      "Under professional guidance, we implement conditioning programs including wellness tea experiences, herbal baths, dietary guidance, and lifestyle adjustments."
    ),
  },
  {
    number: "04",
    title: tr("継続的な追跡と最適化", "持续跟踪优化", "Continuous Tracking & Optimization"),
    description: tr(
      "定期的なフォローアップにより調理効果を評価し、身体の変化に応じてプログラムを動的に調整し、健康管理目標の持続的な達成と長期的な維持を確保します。",
      "定期回访评估调理效果，根据身体变化动态调整方案，确保健康管理目标的持续达成和长期维护。",
      "We regularly evaluate conditioning effects and dynamically adjust programs based on bodily changes, ensuring sustained achievement and long-term maintenance of health goals."
    ),
  },
];

const founderCredentials = [
  tr("数十年の東西医学実践経験", "几十年东西方医学实践经验", "Decades of East-West Medical Practice Experience"),
  tr("非薬物自然養生理念に精通", "深谙非药物自然养生理念", "Profound Understanding of Non-Drug Natural Wellness"),
  tr("東西の養生体系に通暁", "通晓东西方养生体系", "Well-Versed in Eastern and Western Wellness Systems"),
  tr("温養調理と養生食の専門家", "温养调理与养生膳食专家", "Expert in Warm Nourishment Conditioning & Wellness Diet"),
  tr("健康なライフスタイルの普及に尽力", "致力于健康生活方式推广", "Dedicated to Promoting Healthy Lifestyles"),
];

/* ─── Animation Variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

const easeEnter = [0, 0, 0.2, 1] as [number, number, number, number];
const easeSpring = [0.34, 1.56, 0.64, 1] as [number, number, number, number];

/* ═══════════════════════════════════════════════════
   Section: Hero
   ═══════════════════════════════════════════════════ */
function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const t = useT();

  return (
    <section
      ref={ref}
      className="relative flex min-h-[50vh] items-center justify-center overflow-hidden md:min-h-[50vh]"
      style={{ minHeight: "50vh" }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/about-clinic.jpg)", objectPosition: "center 40%" }}
      />
      {/* Overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(15,13,10,0.5)" }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <motion.span
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.6, ease: easeEnter }}
          className="font-noto-sans text-[11px] font-medium uppercase tracking-[0.15em] text-warm-gold"
        >
          ABOUT US
        </motion.span>

        <motion.h1
          initial={reduced ? {} : { opacity: 0, y: 40, filter: "blur(8px)" }}
          animate={isInView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.8, delay: 0.2, ease: easeEnter }}
          className="mt-4 font-noto-serif text-[32px] font-normal leading-[1.2] tracking-[0.06em] text-parchment md:text-[48px]"
        >
          {t(aboutTrans.heroTitle)}
        </motion.h1>

        <motion.p
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.7, delay: 0.4, ease: easeEnter }}
          className="mt-4 max-w-[600px] font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-parchment/60 md:text-[16px]"
        >
          {t(aboutTrans.heroSubtitle)}
        </motion.p>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Section: Company Story
   ═══════════════════════════════════════════════════ */
function StorySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const t = useT();

  useGSAP(
    () => {
      if (reduced) return;

      const blocks = gsap.utils.toArray<HTMLElement>(".story-block");
      blocks.forEach((block) => {
        const text = block.querySelector(".story-text");
        const img = block.querySelector(".story-image");

        if (text) {
          gsap.from(text.children, {
            y: 40,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: block,
              start: "top 80%",
              once: true,
            },
          });
        }

        if (img) {
          const isLeft = img.classList.contains("img-left");
          gsap.from(img, {
            x: isLeft ? -60 : 60,
            opacity: 0,
            duration: 0.9,
            ease: "power2.out",
            scrollTrigger: {
              trigger: block,
              start: "top 80%",
              once: true,
            },
          });
        }
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      id="story"
      ref={containerRef}
      className="bg-parchment py-16 md:py-24 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Story Block 1 */}
        <div className="story-block flex flex-col items-center gap-8 lg:flex-row lg:gap-12">
          <div className="story-text w-full lg:w-[55%]">
            <span className="inline-block font-noto-sans text-[11px] font-medium uppercase tracking-[0.15em] text-warm-gold">
              {t(aboutTrans.storyLabel)}
            </span>
            <h2 className="mt-4 whitespace-pre-line font-noto-serif text-[26px] font-medium leading-[1.3] tracking-[0.04em] text-ink lg:text-[36px]">
              {t(aboutTrans.storyHeading1)}
            </h2>
            <p className="mt-6 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(aboutTrans.storyPara1)}
            </p>
            <p className="mt-4 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(aboutTrans.storyPara2)}
            </p>
          </div>
          <div className="story-image img-right w-full lg:w-[45%]">
            <img
              src="/about-founder.jpg"
              alt={t(aboutTrans.founderName)}
              className="w-full rounded-soft shadow-elevated"
              loading="lazy"
            />
          </div>
        </div>

        {/* Story Block 2 */}
        <div className="story-block mt-16 flex flex-col items-center gap-8 lg:mt-24 lg:flex-row-reverse lg:gap-12">
          <div className="story-text w-full lg:w-[55%]">
            <h2 className="whitespace-pre-line font-noto-serif text-[26px] font-medium leading-[1.3] tracking-[0.04em] text-ink lg:text-[36px]">
              {t(aboutTrans.storyHeading2)}
            </h2>
            <p className="mt-6 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(aboutTrans.storyPara3)}
            </p>
            <p className="mt-4 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(aboutTrans.storyPara4)}
            </p>
          </div>
          <div className="story-image img-left w-full lg:w-[45%]">
            <img
              src="/about-herbs.jpg"
              alt="Herbal medicine"
              className="w-full rounded-soft shadow-elevated"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Section: Founder Profile
   ═══════════════════════════════════════════════════ */
function FounderSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const t = useT();

  useGSAP(
    () => {
      if (reduced) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      tl.from(".founder-portrait", {
        scale: 0.95,
        opacity: 0,
        duration: 0.8,
        ease: "back.out(1.2)",
      })
        .from(
          ".founder-label",
          { y: 30, opacity: 0, duration: 0.6, ease: "power2.out" },
          0.2
        )
        .from(
          ".founder-name",
          { y: 40, opacity: 0, duration: 0.8, ease: "power2.out" },
          0.3
        )
        .from(
          ".founder-title",
          { y: 30, opacity: 0, duration: 0.6, ease: "power2.out" },
          0.5
        )
        .from(
          ".founder-divider",
          { scaleX: 0, transformOrigin: "left", duration: 0.5, ease: "power2.out" },
          0.6
        )
        .from(
          ".founder-bio p",
          { y: 30, opacity: 0, duration: 0.8, stagger: 0.15, ease: "power2.out" },
          0.7
        )
        .from(
          ".founder-cred li",
          { y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" },
          1.0
        );
    },
    { scope: containerRef }
  );

  return (
    <section
      id="founder"
      ref={containerRef}
      className="bg-deep-ink py-16 md:py-24 lg:py-[120px]"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-12 px-6 lg:flex-row lg:gap-16">
        {/* Portrait */}
        <div className="founder-portrait w-full max-w-[300px] shrink-0 lg:w-[40%] lg:max-w-none">
          <div className="relative aspect-[3/4] overflow-hidden rounded-soft shadow-glow-gold">
            <img
              src="/about-founder.jpg"
              alt={t(aboutTrans.founderName)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

        {/* Text */}
        <div className="w-full lg:w-[60%]">
          <span className="founder-label inline-block font-noto-sans text-[11px] font-medium uppercase tracking-[0.15em] text-warm-gold">
            {t(aboutTrans.founderLabel)}
          </span>
          <h2 className="founder-name mt-4 font-noto-serif text-[32px] font-normal leading-[1.2] tracking-[0.06em] text-parchment lg:text-[48px]">
            {t(aboutTrans.founderName)}
          </h2>
          <p className="founder-title mt-2 font-noto-serif text-[18px] font-normal leading-[1.5] tracking-[0.05em] text-warm-gold/80 lg:text-[20px]">
            {t(aboutTrans.founderTitle)}
          </p>
          <div
            className="founder-divider my-6 h-[1px] w-10 bg-warm-gold/40"
          />
          <div className="founder-bio">
            <p className="font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-parchment/70">
              {t(aboutTrans.founderBio1)}
            </p>
            <p className="mt-4 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-parchment/70">
              {t(aboutTrans.founderBio2)}
            </p>
          </div>
          <ul className="founder-cred mt-8 space-y-3">
            {founderCredentials.map((cred, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-warm-gold" />
                <span className="font-noto-sans text-[13px] leading-[1.7] tracking-[0.01em] text-parchment/60 lg:text-[14px]">
                  {t(cred)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Section: Philosophy Deep Dive
   ═══════════════════════════════════════════════════ */
function PhilosophySection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20%" });
  const reduced = useReducedMotion();
  const t = useT();

  return (
    <section
      id="philosophy-deep"
      ref={ref}
      className="bg-parchment py-16 md:py-24 lg:py-[120px]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Header */}
        <motion.div
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.8, ease: easeEnter }}
          className="mb-12 text-center lg:mb-16"
        >
          <span className="inline-block font-noto-sans text-[11px] font-medium uppercase tracking-[0.15em] text-warm-gold">
            PHILOSOPHY
          </span>
          <h2 className="mt-4 font-noto-serif text-[26px] font-medium leading-[1.3] tracking-[0.04em] text-ink lg:text-[36px]">
            {t(aboutTrans.philosophyTitle)}
          </h2>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {philosophyCardsData.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={i}
                initial={reduced ? {} : scaleIn.hidden}
                animate={isInView ? scaleIn.visible : {}}
                transition={{
                  duration: 0.7,
                  delay: 0.3 + i * 0.12,
                  ease: easeSpring,
                }}
                whileHover={
                  reduced
                    ? {}
                    : { y: -4, boxShadow: "0 8px 32px rgba(26,24,20,0.1)" }
                }
                className={`group rounded-soft border-t-[3px] ${card.borderColor} bg-white p-8 shadow-card transition-colors duration-300 lg:p-8`}
              >
                <div className="mb-4 inline-flex items-center justify-center rounded-full bg-parchment p-3">
                  <Icon
                    className="h-6 w-6 text-warm-gold"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-noto-serif text-[22px] font-medium leading-[1.35] tracking-[0.03em] text-ink lg:text-[28px]">
                  {t(card.title)}
                </h3>
                <p className="mt-3 font-noto-sans text-[13px] leading-[1.7] tracking-[0.01em] text-warm-gray lg:text-[14px]">
                  {t(card.description)}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Section: Methodology
   ═══════════════════════════════════════════════════ */
function MethodologySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const t = useT();

  useGSAP(
    () => {
      if (reduced) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
          once: true,
        },
      });

      tl.from(".method-header", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
      }).from(
        ".timeline-line",
        { scaleY: 0, transformOrigin: "top", duration: 1.0, ease: "power2.out" },
        0.3
      );

      gsap.utils.toArray<HTMLElement>(".method-step").forEach((step, i) => {
        gsap.from(step, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          delay: 0.3 + i * 0.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 75%",
            once: true,
          },
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      id="methodology"
      ref={containerRef}
      className="py-16 md:py-24 lg:py-[120px]"
      style={{ backgroundColor: "rgba(232,213,196,0.3)" }}
    >
      <div className="mx-auto max-w-[1000px] px-6">
        {/* Header */}
        <div className="method-header mb-12 text-center lg:mb-16">
          <span className="inline-block font-noto-sans text-[11px] font-medium uppercase tracking-[0.15em] text-warm-gold">
            OUR APPROACH
          </span>
          <h2 className="mt-4 font-noto-serif text-[26px] font-medium leading-[1.3] tracking-[0.04em] text-ink lg:text-[36px]">
            {t(aboutTrans.methodologyTitle)}
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Central line - hidden on mobile */}
          <div className="timeline-line absolute left-1/2 top-0 hidden h-full w-[1px] bg-stone-custom lg:block" />

          {/* Mobile line */}
          <div className="absolute left-4 top-0 h-full w-[1px] bg-stone-custom lg:hidden" />

          <div className="space-y-12 lg:space-y-16">
            {stepsData.map((step, i) => {
              const isLeft = i % 2 === 0;
              return (
                <div
                  key={step.number}
                  className={`method-step relative flex items-start gap-8 lg:items-center ${
                    isLeft ? "lg:flex-row" : "lg:flex-row-reverse"
                  }`}
                >
                  {/* Mobile dot */}
                  <div className="absolute left-4 top-2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-warm-gold bg-parchment lg:hidden" />

                  {/* Desktop dot on line */}
                  <div
                    className={`absolute left-1/2 top-2 hidden h-3 w-3 -translate-x-1/2 rounded-full border-2 border-warm-gold bg-parchment lg:block`}
                  />

                  {/* Content */}
                  <div
                    className={`pl-10 lg:w-1/2 lg:pl-0 ${
                      isLeft ? "lg:pr-16 lg:text-right" : "lg:pl-16 lg:text-left"
                    }`}
                  >
                    <span className="font-noto-serif text-[40px] font-normal leading-none text-warm-gold/30 lg:text-[48px]">
                      {step.number}
                    </span>
                    <h3 className="mt-2 font-noto-serif text-[22px] font-medium leading-[1.35] tracking-[0.03em] text-ink lg:text-[28px]">
                      {t(step.title)}
                    </h3>
                    <p className="mt-3 font-noto-sans text-[13px] leading-[1.7] tracking-[0.01em] text-warm-gray lg:text-[14px]">
                      {t(step.description)}
                    </p>
                  </div>

                  {/* Empty space for other side */}
                  <div className="hidden lg:block lg:w-1/2" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Section: CTA Banner
   ═══════════════════════════════════════════════════ */
function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const t = useT();

  return (
    <section ref={ref} className="bg-deep-ink py-16 md:py-20 lg:py-20">
      <div className="mx-auto max-w-[800px] px-6 text-center">
        <motion.h2
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.8, ease: easeEnter }}
          className="font-noto-serif text-[22px] font-medium leading-[1.35] tracking-[0.03em] text-parchment lg:text-[28px]"
        >
          {t(aboutTrans.ctaHeading)}
        </motion.h2>

        <motion.p
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.7, delay: 0.2, ease: easeEnter }}
          className="mt-4 font-noto-sans text-[15px] leading-[1.8] tracking-[0.02em] text-parchment/60"
        >
          {t(aboutTrans.ctaSubtext)}
        </motion.p>

        <motion.div
          initial={reduced ? {} : fadeUp.hidden}
          animate={isInView ? fadeUp.visible : {}}
          transition={{ duration: 0.7, delay: 0.4, ease: easeEnter }}
          className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link
            to="/services"
            className="inline-flex items-center rounded-full border border-warm-gold px-8 py-3.5 font-noto-sans text-[13px] font-medium tracking-[0.08em] text-warm-gold transition-colors duration-300 hover:bg-warm-gold/10 lg:text-[14px]"
          >
            {t(aboutTrans.ctaServicesBtn)}
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-warm-gold px-8 py-3.5 font-noto-sans text-[13px] font-medium tracking-[0.08em] text-deep-ink transition-all duration-300 hover:brightness-110 lg:text-[14px]"
          >
            {t(aboutTrans.ctaContactBtn)}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════
   Main About Page
   ═══════════════════════════════════════════════════ */
export default function About() {
  return (
    <main className="font-noto-sans">
      <HeroSection />
      <StorySection />
      <FounderSection />
      <PhilosophySection />
      <MethodologySection />
      <CTASection />
    </main>
  );
}
