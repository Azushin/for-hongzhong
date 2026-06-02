import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { MapPin, Mail, Phone } from 'lucide-react'
import { useT, tr } from '../hooks/useT'

gsap.registerPlugin(ScrollTrigger)

/* ─────────── Translations ─────────── */

const homeTranslations = {
  // Hero Section
  heroTagline: tr('健康こそ、幸せな生活と豊かさの礎である', '健康是快乐生活与财富之基石', 'Health is the foundation of a happy life and wealth'),
  heroCompanyForm: tr('株式会社', '株式会社', 'Co., Ltd.'),
  heroTitle: tr('鴻衷', '鸿衷', 'Hongzhong'),
  heroSubtitle: tr('科学・誠実・温かみ・品質', '科学·严谨·温和·品质', 'Science · Integrity · Warmth · Quality'),
  heroCta: tr('詳細を見る', '探索更多', 'Explore More'),

  // Introduction Section
  introImgAlt: tr('鴻衷株式会社の相談室', '鸿衷株式会社咨询室', 'Hongzhong Co., Ltd. Consultation Room'),
  introHeadingLine1: tr('科学を基盤に', '以科学为基', 'Grounded in Science'),
  introHeadingLine2: tr('温和を道とする', '以温和为道', 'Guided by Gentleness'),
  introParagraph: tr(
    '鴻衷株式会社は、東西医学の豊かな臨床実践経験を基盤に、非薬物の自然养生理念を実践しています。温養を核として、养生茶、バランス調理、薬草風呂、栄養食事などの手段を組み合わせ、健康に配慮しながら温和に養生し、お一人お一人のお客様がより健康で、より幸せで、より活力に満ちた生活を送れるよう基盤を築きます。',
    '鸿衷株式会社以几十年东西方医学的丰富临床实践经验为基础，践行非药物自然养生理念。以温养为核心，结合养生茶饮、平衡调理、泡浴、营养膳食等手段，关注健康，温和养生，为每一位客户更健康、更快乐、更有活力的生活奠定基石。',
    'Hongzhong Co., Ltd. practices non-pharmaceutical natural wellness based on decades of clinical experience in Eastern and Western medicine. With warm nourishment at its core, combining wellness tea, balanced conditioning, herbal baths, and nutritional meals, we lay the foundation for each client to live a healthier, happier, and more vibrant life.'
  ),
  introStat1Highlight: tr('数十年の実践経験', '数十年实践经验', 'Decades of Experience'),
  introStat1Desc: tr('東西の健康法融合', '东西方养生融合', 'East-West Wellness Fusion'),
  introStat2Highlight: tr('非薬物自然养生', '非药物自然养生', 'Non-Drug Natural Wellness'),
  introStat2Desc: tr('温養バランス調理', '温养平衡调理', 'Warm Balance Conditioning'),
  introStat3Highlight: tr('パーソナライズ', '个性化', 'Personalized'),
  introStat3Desc: tr('健康ライフカスタマイズ', '健康生活定制', 'Health Life Customization'),
  introCta: tr('詳細はこちら →', '了解更多关于我们 →', 'Learn More About Us →'),

  // Philosophy Section
  philHeading: tr('科学・誠実・温かみ・品質', '科学·严谨·温和·品质', 'Science · Integrity · Warmth · Quality'),
  philParagraph: tr(
    '私たちは、真の健康管理は科学の基盤の上に築かれ、厳格な態度で一つ一つの細部に対し、温和な方法で心身を調理し、卓越した品質で信頼を勝ち取るべきだと確信しています。',
    '我们坚信，真正的健康管理应建立在科学的基础之上，以严谨的态度对待每一个细节，以温和的方式调理身心，以卓越的品质赢得信赖。',
    'We firmly believe that true health management should be built on a scientific foundation, with a rigorous attitude toward every detail, gentle methods to nurture body and mind, and exceptional quality to earn trust.'
  ),
  philQuote: tr('「医者の仁心、精進不懈」', '医者仁心，精益求精', 'Medical benevolence, pursuit of excellence'),

  // Services Section
  svcHeading: tr('3大核心サービス', '三大核心服务', 'Three Core Services'),
  svcParagraph: tr(
    '健康相談から养生調理まで、あなたの心身の健康を全方位で守ります',
    '从健康咨询到养生调理，全方位守护您的身心健康',
    'From health consultation to wellness conditioning, comprehensive care for your body and mind'
  ),
  svcExplore: tr('詳細を見る →', '了解详情 →', 'Learn More →'),
  svc1Title: tr('健康相談', '健康咨询', 'Health Consultation'),
  svc1Desc: tr(
    '健康診断プログラム提案、既往健康状況分析、特定健康管理プログラム作成',
    '健康体检方案建议、既往健康情况分析、特定健康管理方案制定',
    'Health checkup program recommendations, past health status analysis, specific health management program development'
  ),
  svc2Title: tr('身体調理', '身体调理', 'Body Conditioning'),
  svc2Desc: tr(
    '养生茶体験、薬草足湯体験、薬草食事補助指導、季節养生指導',
    '养生茶饮体验、草本泡脚体验、草本饮食辅助指导、季节性养生指导',
    'Wellness tea experience, herbal foot bath experience, herbal dietary guidance, seasonal wellness guidance'
  ),
  svc3Title: tr('养生指導', '养生指导', 'Wellness Guidance'),
  svc3Desc: tr(
    '高血圧、糖尿病などの生活習慣改善、不妊調理、産後回復、精神リラックス',
    '高血压、糖尿病等生活方式规划、不孕调理、产后恢复、精神舒缓',
    'Lifestyle planning for hypertension, diabetes, etc., infertility care, postpartum recovery, mental relaxation'
  ),

  // Products Section
  prodHeading: tr('厳選良品', '精选良品', 'Curated Products'),
  prodParagraph: tr(
    '厳選された良質原料、受け継がれる職人の技',
    '严选优质原料，传承匠心工艺',
    'Carefully selected quality ingredients, inherited artisan craftsmanship'
  ),
  prod1Name: tr('养生茶', '养生茶饮', 'Wellness Tea'),
  prod2Name: tr('薬草風呂', '草本泡浴', 'Herbal Bath'),
  prod3Name: tr('栄養スープパック', '营养汤包', 'Nutrition Soup Pack'),
  prod4Name: tr('健康食品', '健康食品', 'Health Food'),
  prodCategories: tr(
    '养生茶 ・ 薬草風呂 ・ 栄養スープパック ・ 健康食品',
    '养生茶饮 · 草本泡浴 · 营养汤包 · 健康食品',
    'Wellness Tea · Herbal Bath · Nutrition Soup · Health Food'
  ),
  prodCta: tr('全商品を見る →', '查看全部商品 →', 'View All Products →'),

  // Contact CTA Section
  contactHeading: tr('あなたの健康の旅を始める', '开启您的健康之旅', 'Begin Your Health Journey'),
  contactParagraph: tr(
    '健康相談をお求めの方も、养生製品について知りたい方も、鴻衷株式会社は専門性と誠実さをもってお客様にサービスを提供いたします。健康に配慮し、温和に养生——健康をあなたの幸せな生活と豊かさの礎としましょう。',
    '无论您是寻求健康咨询，还是希望了解我们的养生产品，鸿衷株式会社都将以专业和真诚为您服务。关注健康，温和养生——让健康成为您快乐生活与财富的基石。',
    'Whether you are seeking health consultation or interested in our wellness products, Hongzhong Co., Ltd. will serve you with professionalism and sincerity. Care for your health, nourish gently — let health become the foundation of your happy life and prosperity.'
  ),
  contactBtn: tr('お問い合わせ', 'お問い合わせ', 'Contact Us'),
  contactLabelAddress: tr('住所', '地址信息', 'Address'),
  contactLabelEmail: tr('メール', '邮箱地址', 'Email'),
  contactLabelPhone: tr('電話番号', '联系电话', 'Phone'),
}

/* ─────────── SVG Icons ─────────── */

function LeafIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="48" height="48" viewBox="0 0 48 48" fill="none">
      <path
        d="M24 4C12 4 4 16 4 28C4 36 10 42 18 42C26 42 32 36 32 28C32 20 28 12 24 4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <path d="M24 12V36" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path d="M18 22C18 22 21 20 24 22C27 24 30 22 30 22" stroke="currentColor" strokeWidth="1" opacity="0.4" fill="none" />
    </svg>
  )
}

function DividerWave({ className = '' }: { className?: string }) {
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    if (!pathRef.current) return
    const path = pathRef.current
    const length = path.getTotalLength()
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })

    const tl = gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.5,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: path,
        start: 'top 85%',
      },
    })

    return () => { tl.kill() }
  }, [])

  return (
    <svg className={className} width="120" height="16" viewBox="0 0 120 16" fill="none">
      <path
        ref={pathRef}
        d="M2 8C2 8 20 2 40 8C60 14 80 2 100 8C110 11 118 8 118 8"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  )
}

function ScrollIndicator() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const handleScroll = () => {
      if (!ref.current) return
      gsap.to(ref.current, {
        opacity: window.scrollY > 100 ? 0 : 1,
        duration: 0.3,
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div ref={ref} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
      <div className="animate-scroll-pulse">
        <svg width="2" height="40" viewBox="0 0 2 40" fill="none">
          <line x1="1" y1="0" x2="1" y2="36" stroke="#C4A35A" strokeWidth="1" />
          <circle cx="1" cy="38" r="2" fill="#C4A35A" />
        </svg>
      </div>
    </div>
  )
}

/* ─────────── Section 1: Hero ─────────── */

function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const subLabelRef = useRef<HTMLSpanElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const engRef = useRef<HTMLSpanElement>(null)
  const taglineRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set([subLabelRef.current, titleRef.current, engRef.current, taglineRef.current, ctaRef.current], {
        opacity: 0,
        y: 40,
      })
      gsap.set(overlayRef.current, { opacity: 0 })

      // Load animation timeline
      const tl = gsap.timeline({ delay: 0.2 })

      tl.to(overlayRef.current, { opacity: 1, duration: 0.5 })
        .to(subLabelRef.current, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.1)
        .to(titleRef.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power4.out' }, 0.3)
        .to(engRef.current, { opacity: 0.8, y: 0, duration: 0.6, ease: 'power2.out' }, 0.6)
        .to(taglineRef.current, { opacity: 0.7, y: 0, duration: 0.7, ease: 'power2.out' }, 0.8)
        .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 1.0)

      // Parallax on scroll
      gsap.to(videoRef.current, {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.to(contentRef.current, {
        yPercent: 5,
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '50% top',
          scrub: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100dvh] w-full overflow-hidden flex items-center justify-center"
    >
      {/* Video Background */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: 'saturate(0.8)' }}
        poster="/hero-bg.jpg"
      >
        <source src="/hero-ambient.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-[1]"
        style={{
          background: 'linear-gradient(180deg, rgba(15,13,10,0.3) 0%, rgba(15,13,10,0.6) 100%)',
        }}
      />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center text-center px-6"
      >
        <p
          ref={taglineRef}
          className="font-sans text-sm text-parchment/70 font-light tracking-[0.12em] mt-4 mb-3"
        >
          <TranslationSpan textKey={homeTranslations.heroTagline} />
        </p>
        <span
          ref={subLabelRef}
          className="font-serif text-lg md:text-xl text-warm-gold tracking-[0.3em] mb-4"
        >
          <TranslationSpan textKey={homeTranslations.heroCompanyForm} />
        </span>

        <h1
          ref={titleRef}
          className="font-serif text-[40px] md:text-[72px] text-parchment font-light tracking-[0.15em]"
          style={{ textShadow: '0 2px 20px rgba(15,13,10,0.3)' }}
        >
          <TranslationSpan textKey={homeTranslations.heroTitle} />
        </h1>

        <span
          ref={engRef}
          className="font-sans text-xs text-warm-gold/80 tracking-[0.4em] mt-3"
        >
          HONGZHONG
        </span>

        <p
          ref={taglineRef}
          className="font-sans text-sm text-parchment/70 font-light tracking-[0.15em] mt-6"
        >
          <TranslationSpan textKey={homeTranslations.heroSubtitle} />
        </p>

        <a
          ref={ctaRef}
          href="#intro"
          className="btn-secondary mt-10"
          onClick={(e) => {
            e.preventDefault()
            const el = document.getElementById('intro')
            if (el) el.scrollIntoView({ behavior: 'smooth' })
          }}
        >
          <TranslationSpan textKey={homeTranslations.heroCta} />
        </a>
      </div>

      <ScrollIndicator />
    </section>
  )
}

/* ─────────── Section 2: Introduction ─────────── */

function IntroSection() {
  const t = useT()
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sectionRef.current || !imageRef.current || !textRef.current) return

    const ctx = gsap.context(() => {
      // Image slide from left
      gsap.from(imageRef.current, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        x: -60,
        opacity: 0,
        duration: 0.9,
        ease: 'power2.out',
      })

      // Text elements
      const textElements = textRef.current!.querySelectorAll('.animate-in')
      gsap.from(textElements, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
        delay: 0.2,
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="bg-parchment py-16 md:py-24 lg:py-32"
    >
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div
            ref={imageRef}
            className="rounded-lg overflow-hidden shadow-card group"
          >
            <div className="aspect-[4/5] overflow-hidden">
              <img
                src="/about-clinic.jpg"
                alt={t(homeTranslations.introImgAlt)}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                loading="lazy"
              />
            </div>
          </div>

          {/* Text */}
          <div ref={textRef} className="lg:pl-4">
            <span className="animate-in block text-label text-warm-gold mb-4">
              ABOUT US
            </span>

            <h2 className="animate-in font-serif text-[32px] md:text-[48px] text-ink leading-[1.2] tracking-[0.06em]">
              <TranslationSpan textKey={homeTranslations.introHeadingLine1} />
              <br />
              <TranslationSpan textKey={homeTranslations.introHeadingLine2} />
            </h2>

            <p className="animate-in font-sans text-base text-warm-gray leading-[1.8] mt-6 max-w-[520px]">
              <TranslationSpan textKey={homeTranslations.introParagraph} />
            </p>

            {/* Stats */}
            <div className="animate-in flex flex-wrap gap-8 mt-10">
              <IntroStat
                highlight={homeTranslations.introStat1Highlight}
                desc={homeTranslations.introStat1Desc}
              />
              <IntroStat
                highlight={homeTranslations.introStat2Highlight}
                desc={homeTranslations.introStat2Desc}
              />
              <IntroStat
                highlight={homeTranslations.introStat3Highlight}
                desc={homeTranslations.introStat3Desc}
              />
            </div>

            {/* CTA */}
            <Link
              to="/about"
              className="animate-in inline-block mt-8 font-sans text-sm text-ink relative group"
            >
              <span className="transition-colors duration-300 group-hover:text-warm-gold">
                <TranslationSpan textKey={homeTranslations.introCta} />
              </span>
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-warm-gold transition-all duration-300 group-hover:w-full" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────── Section 3: Philosophy ─────────── */

function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null)
  const charsRef = useRef<HTMLSpanElement[]>([])

  const t = useT()
  const text = t(homeTranslations.philHeading)
  const chars: string[] = text.split('')

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      // Character-by-character reveal
      charsRef.current.forEach((char, i) => {
        if (!char) return
        gsap.from(char, {
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          },
          opacity: 0,
          y: 20,
          duration: 0.4,
          delay: i * 0.04,
          ease: 'power2.out',
        })
      })

      // Other elements
      const elements = sectionRef.current!.querySelectorAll('.phil-anim')
      gsap.from(elements, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        delay: 0.5,
        ease: 'power2.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="bg-deep-ink py-20 md:py-32 lg:py-40"
    >
      <div className="max-w-[1000px] mx-auto px-6 text-center">
        <div className="flex justify-center mb-8">
          <DividerWave className="text-warm-gold/40" />
        </div>

        <span className="phil-anim block text-label text-warm-gold mb-8">
          PHILOSOPHY
        </span>

        <h2 className="font-serif text-[36px] md:text-[56px] lg:text-[72px] text-parchment tracking-[0.15em] leading-[1.15]">
          {chars.map((char, i) => (
            <span
              key={`${char}-${i}`}
              ref={(el) => { if (el) charsRef.current[i] = el }}
              style={{ display: 'inline-block', opacity: 0 }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h2>

        <p className="phil-anim font-sans text-base text-parchment/60 leading-[1.8] max-w-[600px] mx-auto mt-10">
          <TranslationSpan textKey={homeTranslations.philParagraph} />
        </p>

        <div
          className="phil-anim w-[60px] h-[1px] bg-warm-gold/30 mx-auto my-12"
        />

        <p className="phil-anim font-serif text-lg md:text-xl text-warm-gold/70 italic">
          <TranslationSpan textKey={homeTranslations.philQuote} />
        </p>
      </div>
    </section>
  )
}

/* ─────────── Section 4: Services Preview ─────────── */

function ServicesSection() {
  const t = useT()
  const sectionRef = useRef<HTMLElement>(null)

  const services = [
    {
      image: '/service-consulting.jpg',
      title: homeTranslations.svc1Title,
      description: homeTranslations.svc1Desc,
      link: '/services',
    },
    {
      image: '/service-wellness.jpg',
      title: homeTranslations.svc2Title,
      description: homeTranslations.svc2Desc,
      link: '/services',
    },
    {
      image: '/service-lifestyle.jpg',
      title: homeTranslations.svc3Title,
      description: homeTranslations.svc3Desc,
      link: '/services',
    },
  ]

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      // Header
      const header = sectionRef.current!.querySelectorAll('.svc-header-anim')
      gsap.from(header, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
      })

      // Cards
      const cards = sectionRef.current!.querySelectorAll('.svc-card')
      gsap.from(cards, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        scale: 0.95,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        delay: 0.4,
        ease: 'back.out(1.2)',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="services-preview"
      ref={sectionRef}
      className="bg-parchment py-16 md:py-24 lg:py-32"
    >
      <div className="section-container">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <span className="svc-header-anim block text-label text-warm-gold mb-4">
            SERVICES
          </span>
          <h2 className="svc-header-anim font-serif text-[32px] md:text-[36px] text-ink tracking-[0.04em]">
            <TranslationSpan textKey={homeTranslations.svcHeading} />
          </h2>
          <p className="svc-header-anim font-sans text-base text-warm-gray mt-4 max-w-[600px] mx-auto">
            <TranslationSpan textKey={homeTranslations.svcParagraph} />
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Link
              key={index}
              to={service.link}
              className="svc-card group block bg-white rounded-lg shadow-card overflow-hidden transition-all duration-350 hover:-translate-y-1.5 hover:shadow-hover"
              style={{
                transform:
                  typeof window !== 'undefined' && window.innerWidth >= 768
                    ? `perspective(1000px) rotateY(${index === 0 ? '-3' : index === 2 ? '3' : '0'}deg)`
                    : 'none',
              }}
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={service.image}
                  alt={t(service.title)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-[22px] md:text-[24px] text-ink tracking-wide">
                  <TranslationSpan textKey={service.title} />
                </h3>
                <p className="font-sans text-sm text-warm-gray mt-3 leading-relaxed">
                  <TranslationSpan textKey={service.description} />
                </p>
                <span className="inline-block mt-4 font-sans text-sm text-ink group-hover:text-warm-gold transition-colors duration-300">
                  <TranslationSpan textKey={homeTranslations.svcExplore} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────── Section 5: Products Showcase ─────────── */

function ProductsSection() {
  const t = useT()
  const sectionRef = useRef<HTMLElement>(null)

  const products = [
    { name: homeTranslations.prod1Name, image: '/service-wellness.jpg' },
    { name: homeTranslations.prod2Name, image: '/service-lifestyle.jpg' },
    { name: homeTranslations.prod3Name, image: '/service-consulting.jpg' },
    { name: homeTranslations.prod4Name, image: '/about-clinic.jpg' },
  ]

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      const header = sectionRef.current!.querySelectorAll('.prod-header-anim')
      gsap.from(header, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
      })

      const items = sectionRef.current!.querySelectorAll('.prod-item')
      gsap.from(items, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        scale: 0.9,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        delay: 0.3,
        ease: 'power2.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="products"
      ref={sectionRef}
      className="bg-moss py-16 md:py-24 lg:py-32"
    >
      <div className="section-container">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <span className="prod-header-anim block text-label text-warm-gold mb-4">
            PRODUCTS
          </span>
          <h2 className="prod-header-anim font-serif text-[32px] md:text-[36px] text-parchment tracking-[0.04em]">
            <TranslationSpan textKey={homeTranslations.prodHeading} />
          </h2>
          <p className="prod-header-anim font-sans text-base text-parchment/60 mt-4 max-w-[600px] mx-auto">
            <TranslationSpan textKey={homeTranslations.prodParagraph} />
          </p>
        </div>

        {/* Product Grid (CSS-based instead of WebGL for reliability) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <motion.div
              key={t(product.name)}
              className="prod-item relative group"
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.35 }}
            >
              <div className="aspect-[3/4] rounded-lg overflow-hidden bg-deep-ink/30">
                <img
                  src={product.image}
                  alt={t(product.name)}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:saturate-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-ink/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-serif text-lg text-parchment tracking-wider">
                    <TranslationSpan textKey={product.name} />
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Category Labels */}
        <p className="text-center font-sans text-xs text-parchment/50 tracking-[0.15em] mt-10">
          <TranslationSpan textKey={homeTranslations.prodCategories} />
        </p>

        {/* CTA */}
        <div className="text-center mt-10">
          <Link
            to="/products"
            className="btn-secondary border-parchment text-parchment hover:bg-parchment/10"
          >
            <TranslationSpan textKey={homeTranslations.prodCta} />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ─────────── Section 6: Contact CTA ─────────── */

function ContactCTASection() {
  const t = useT()
  const sectionRef = useRef<HTMLElement>(null)

  const contactInfo = [
    { icon: MapPin, label: homeTranslations.contactLabelAddress },
    { icon: Mail, label: homeTranslations.contactLabelEmail },
    { icon: Phone, label: homeTranslations.contactLabelPhone },
  ]

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      const elements = sectionRef.current!.querySelectorAll('.cta-anim')
      gsap.from(elements, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power2.out',
      })

      const icons = sectionRef.current!.querySelectorAll('.cta-icon-anim')
      gsap.from(icons, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        delay: 0.8,
        ease: 'power2.out',
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="contact-cta"
      ref={sectionRef}
      className="relative py-16 md:py-24 lg:py-32 overflow-hidden"
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{ backgroundImage: 'url(/contact-bg.jpg)' }}
      />
      <div className="absolute inset-0 bg-parchment/92" />

      {/* Content */}
      <div className="relative z-10 max-w-[800px] mx-auto px-6 text-center">
        <div className="cta-anim flex justify-center mb-6">
          <div className="animate-float">
            <LeafIcon className="text-sage" />
          </div>
        </div>

        <span className="cta-anim block text-label text-warm-gold mb-4">
          CONTACT
        </span>

        <h2 className="cta-anim font-serif text-[32px] md:text-[48px] text-ink tracking-[0.06em] leading-[1.2]">
          <TranslationSpan textKey={homeTranslations.contactHeading} />
        </h2>

        <p className="cta-anim font-sans text-base text-warm-gray leading-[1.8] mt-6 max-w-[600px] mx-auto">
          <TranslationSpan textKey={homeTranslations.contactParagraph} />
        </p>

        <div className="cta-anim mt-10">
          <Link
            to="/contact"
            className="btn-primary text-base px-12 py-4 tracking-[0.1em]"
          >
            <TranslationSpan textKey={homeTranslations.contactBtn} />
          </Link>
        </div>

        {/* Contact Info Preview */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12">
          {contactInfo.map((item) => (
            <div
              key={t(item.label)}
              className="cta-icon-anim flex items-center gap-2 text-warm-gray"
            >
              <item.icon size={16} className="text-sage" />
              <span className="font-sans text-sm">
                <TranslationSpan textKey={item.label} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─────────── Translation Helpers ─────────── */

function TranslationSpan({ textKey }: { textKey: { ja: string; zh: string; en: string } }) {
  const t = useT()
  return <>{t(textKey)}</>
}

function IntroStat({ highlight, desc }: { highlight: { ja: string; zh: string; en: string }; desc: { ja: string; zh: string; en: string } }) {
  return (
    <div>
      <div className="font-serif text-[24px] md:text-[28px] text-warm-gold">
        <TranslationSpan textKey={highlight} />
      </div>
      <div className="font-sans text-sm text-warm-gray mt-1">
        <TranslationSpan textKey={desc} />
      </div>
    </div>
  )
}

/* ─────────── Home Page ─────────── */

export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <PhilosophySection />
      <ServicesSection />
      <ProductsSection />
      <ContactCTASection />
    </>
  )
}
