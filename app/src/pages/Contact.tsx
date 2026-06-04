import { useState, useCallback, type FormEvent } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router';
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  ChevronDown,
  Map,
  Loader2,
  Check,
} from 'lucide-react';
import { useT, tr } from '../hooks/useT';

/* ────────────────────────────────
   Types
   ──────────────────────────────── */
interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  privacy: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  privacy?: string;
}

/* ────────────────────────────────
   Module-level translations
   ──────────────────────────────── */

const contactTrans = {
  /* Hero */
  heroTitle: tr('お問い合わせ', 'お問い合わせ', 'Contact Us'),
  heroSubtitle: tr(
    'ご相談やご提案など、あなたとの交流を心よりお待ちしております',
    '我们期待与您的交流，无论是咨询还是建议',
    'We look forward to hearing from you, whether for inquiries or suggestions'
  ),

  /* Form section */
  formSectionLabel: tr('メッセージを送る', '发送消息', 'Send a Message'),
  formHeading: tr('お問い合わせフォーム', '填写咨询表单', 'Fill Out the Inquiry Form'),
  formDescription: tr(
    '以下の情報をご記入ください。できるだけ早くご連絡いたします。',
    '请填写以下信息，我们将尽快与您取得联系。',
    'Please fill in the information below and we will contact you as soon as possible.'
  ),

  /* Form fields */
  labelName: tr('お名前', '您的姓名', 'Your Name'),
  placeholderName: tr('お名前を入力してください', '请输入您的姓名', 'Please enter your name'),

  labelEmail: tr('メールアドレス', '电子邮箱', 'Email Address'),
  placeholderEmail: tr('メールアドレスを入力してください', '请输入您的邮箱地址', 'Please enter your email address'),

  labelPhone: tr('電話番号', '联系电话', 'Phone Number'),
  placeholderPhone: tr('電話番号を入力してください', '请输入您的电话号码', 'Please enter your phone number'),

  labelSubject: tr('お問い合わせ種別', '咨询类型', 'Inquiry Type'),
  placeholderSubject: tr('お問い合わせ種別を選択してください', '请选择咨询类型', 'Please select inquiry type'),

  labelMessage: tr('お問い合わせ内容', '咨询内容', 'Inquiry Content'),
  placeholderMessage: tr('お問い合わせ内容を詳しくご記入ください...', '请详细描述您的咨询内容...', 'Please describe your inquiry in detail...'),

  /* Privacy */
  privacyPrefix: tr('個人情報の取り扱いに同意します', '我已阅读并同意', 'I have read and agree to the'),
  privacyLink: tr('プライバシーポリシー', '隐私政策', 'Privacy Policy'),

  /* Submit button */
  submitIdle: tr('送信する', '提交咨询', 'Submit Inquiry'),
  submitLoading: tr('送信中...', '提交中...', 'Submitting...'),
  submitSuccess: tr('送信成功', '提交成功', 'Submitted Successfully'),

  /* Contact info sidebar */
  contactInfoHeading: tr('連絡先', '联系方式', 'Contact Information'),

  labelAddress: tr('住所', '地址', 'Address'),
  addressValue: tr('大阪市中央区北久宝寺町4丁目3-8-901', '大阪市中央区北久宝寺町4丁目3-8-901', '4-3-8-901 Kita-Kyuhojimachi, Chuo-ku, Osaka'),
  addressNote: tr('ご来店は予約制です', '欢迎预约到访', 'Visits by appointment only'),

  labelEmailBox: tr('メールアドレス', '电子邮箱', 'Email'),
  emailValue: tr('hongzhonghealthcare@gmail.com', 'hongzhonghealthcare@gmail.com', 'hongzhonghealthcare@gmail.com'),
  emailNote: tr('通常24時間以内に返信', '通常24小时内回复', 'Usually reply within 24 hours'),

  labelPhoneBox: tr('電話番号', '联系电话', 'Phone'),
  phoneValue: tr('090-3659-8041', '090-3659-8041', '090-3659-8041'),
  phoneNote: tr('営業時間 9:00-18:00', '工作时间 9:00-18:00', 'Business hours 9:00-18:00'),

  labelHours: tr('営業時間', '工作时间', 'Business Hours'),
  hoursValue: tr('月曜日～金曜日 9:00 - 18:00', '周一至周五 9:00 - 18:00', 'Monday - Friday 9:00 - 18:00'),
  hoursNote: tr('祝日は変更となる場合があります', '节假日可能调整', 'Hours may vary on holidays'),

  /* Quick links */
  quickLinksHeading: tr('クイックリンク', '快速链接', 'Quick Links'),
  linkPrivacy: tr('プライバシーポリシー', '隐私政策', 'Privacy Policy'),
  linkDisclaimer: tr('免責事項', '免责声明', 'Disclaimer'),
  linkAbout: tr('私たちについて', '关于我们', 'About Us'),

  /* Map placeholder */
  mapLoading: tr('地図を読み込み中...', '地图加载中...', 'Loading map...'),
  mapNote: tr('大阪市中央区北久宝寺町4丁目3-8-901', '大阪市中央区北久宝寺町4丁目3-8-901', '4-3-8-901 Kita-Kyuhojimachi, Chuo-ku, Osaka'),

  /* FAQ */
  faqLabel: tr('よくある質問', '常见问题', 'FAQ'),

  /* CTA Banner */
  ctaHeading: tr('いつでもお手伝いいたします', '我们随时为您提供帮助', 'We are always here to help'),
  ctaSubtext: tr(
    '何かご不明な点がございましたら、遠慮なくお問い合わせください',
    '如有任何疑问，请不要犹豫，立即与我们取得联系',
    'If you have any questions, please do not hesitate to contact us immediately'
  ),
};

const inquiryTypesData = [
  tr('健康相談', '健康咨询', 'Health Consultation'),
  tr('製品相談', '产品咨询', 'Product Inquiry'),
  tr('サービス相談', '服务咨询', 'Service Inquiry'),
  tr('越境医療相談', '跨境医疗咨询', 'Cross-border Medical Consultation'),
  tr('業務提携', '合作洽谈', 'Business Cooperation'),
  tr('その他', '其他', 'Other'),
];

const faqItemsData = [
  {
    question: tr(
      '健康相談はどのように行われますか？',
      '你们的健康咨询是如何进行的？',
      'How is your health consultation conducted?'
    ),
    answer: tr(
      '当社の健康相談は、一対一の専門家サービスモデルを採用しています。まず既往歴、生活習慣などを含む詳細な健康状態評価を行い、その後ベテラン専門家が評価結果に基づいて、パーソナライズされた健康管理プログラムを立案します。',
      '我们的健康咨询采用一对一的专业服务模式。首先进行详细的健康状况评估，包括既往病史、生活习惯等，然后由资深专家根据评估结果制定个性化的健康管理方案。',
      'Our health consultation adopts a one-on-one professional service model. First, a detailed health assessment including medical history and lifestyle habits is conducted, then senior experts develop a personalized health management plan based on the evaluation results.'
    ),
  },
  {
    question: tr(
      '製品は安全で信頼できますか？',
      '产品是否安全可靠？',
      'Are your products safe and reliable?'
    ),
    answer: tr(
      'すべての製品は厳格な品質管理を経ています。輸入予定製品は正規の輸入ルートを通じて導入し、OEM生産製品は専門メーカーに厳格な処方と基準に基づいて生産を委託し、すべての製品の安全性と効果を確保しています。',
      '所有产品均经过严格的质量把控。拟进口产品将通过正规进口渠道引进，OEM生产产品由我们委托专业厂商按照严格的配方和标准生产，确保每一份产品的安全与功效。',
      'All products undergo strict quality control. Products for import will be brought in through formal import channels, and OEM products are manufactured by professional manufacturers according to strict formulas and standards to ensure the safety and efficacy of every product.'
    ),
  },
  {
    question: tr(
      '越境医療サービスには何が含まれますか？',
      '跨境医疗服务包括哪些内容？',
      'What does the cross-border medical service include?'
    ),
    answer: tr(
      '法規の許容範囲内で、健康診断、人工生殖補助、幹細胞治療、がん陽子線治療などの越境先端医療仲介サービスを提供しています。具体的なプログラムは、専門医による評価後に決定されます。',
      '我们在法规允许范围内提供跨境高端医疗的中介服务，包括健康体检、人工生殖辅助、干细胞治疗、癌症中子治疗等。具体方案需经专业医生评估后确定。',
      'Within the scope permitted by regulations, we provide cross-border advanced medical intermediary services including health checkups, assisted reproductive technology, stem cell therapy, and cancer neutron therapy. Specific plans are determined after evaluation by professional physicians.'
    ),
  },
  {
    question: tr(
      'ウェルネス旅行はどのように予約しますか？',
      '如何预约康养旅行？',
      'How do I book a wellness trip?'
    ),
    answer: tr(
      'ウェルネス旅行サービスは事前の相談・予約が必要です。お客様の健康状態とニーズに応じて、適正な旅行会社と連携し、パーソナライズされた旅行プランを立案し、同行の健康サービス指導を提供します。',
      '康养旅行服务需提前咨询预约。我们会根据您的健康状况和需求，与合规旅行社合作制定个性化的旅行方案，并提供随行健康服务指导。',
      'Wellness travel services require advance consultation and booking. Based on your health condition and needs, we work with compliant travel agencies to develop personalized travel plans and provide accompanying health service guidance.'
    ),
  },
  {
    question: tr(
      '相談の返信にはどのくらい時間がかかりますか？',
      '咨询回复需要多长时间？',
      'How long does it take to receive a response?'
    ),
    answer: tr(
      '通常、お問い合わせ受領後24時間以内にメールで返信いたします。緊急の場合はお電話にてご連絡いただければ、できるだけ早く対応いたします。',
      '通常情况下，我们会在收到咨询后的24小时内通过邮件回复。紧急情况可通过电话联系，我们将尽力及时响应。',
      'Usually, we will reply by email within 24 hours of receiving your inquiry. In case of emergency, please contact us by phone and we will do our best to respond promptly.'
    ),
  },
];

const validationMessages = {
  nameRequired: tr('お名前を入力してください', '请输入您的姓名', 'Please enter your name'),
  emailRequired: tr('メールアドレスを入力してください', '请输入您的邮箱地址', 'Please enter your email address'),
  emailInvalid: tr('有効なメールアドレスを入力してください', '请输入有效的邮箱格式', 'Please enter a valid email address'),
  phoneInvalid: tr('有効な電話番号を入力してください', '请输入有效的电话号码', 'Please enter a valid phone number'),
  subjectRequired: tr('お問い合わせ種別を選択してください', '请选择咨询类型', 'Please select an inquiry type'),
  messageRequired: tr('お問い合わせ内容を入力してください', '请输入咨询内容', 'Please enter your inquiry content'),
  messageMinLength: tr('お問い合わせ内容は10文字以上で入力してください', '咨询内容至少10个字符', 'Inquiry content must be at least 10 characters'),
  privacyRequired: tr('プライバシーポリシーに同意してください', '请同意隐私政策', 'Please agree to the privacy policy'),
};

/* ────────────────────────────────
   Animation variants
   ──────────────────────────────── */
/* ────────────────────────────────
   Scroll-triggered wrapper
   ──────────────────────────────── */
function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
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
   FAQ Accordion Item
   ──────────────────────────────── */
function FaqAccordionItem({
  item,
  isOpen,
  onToggle,
  index,
}: {
  item: { question: { ja: string; zh: string; en: string }; answer: { ja: string; zh: string; en: string } };
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}) {
  const t = useT();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.6,
        delay: 0.2 + index * 0.1,
        ease: [0, 0, 0.2, 1] as [number, number, number, number],
      }}
      className="border-b border-stone-custom/50"
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between py-5 text-left transition-colors duration-200 hover:text-warm-gold"
        aria-expanded={isOpen}
      >
        <span className="pr-4 font-noto-serif text-base font-medium leading-[1.5] tracking-[0.02em] text-ink">
          {t(item.question)}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
          className="shrink-0 text-warm-gold"
        >
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="overflow-hidden"
          >
            <p className="pb-5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(item.answer)}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ────────────────────────────────
   Main Page Component
   ──────────────────────────────── */
export default function Contact() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    privacy: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const t = useT();

  const validate = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t(validationMessages.nameRequired);
    }

    if (!formData.email.trim()) {
      newErrors.email = t(validationMessages.emailRequired);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t(validationMessages.emailInvalid);
    }

    if (formData.phone && !/^[\d\s\-()+]{7,20}$/.test(formData.phone)) {
      newErrors.phone = t(validationMessages.phoneInvalid);
    }

    if (!formData.subject) {
      newErrors.subject = t(validationMessages.subjectRequired);
    }

    if (!formData.message.trim()) {
      newErrors.message = t(validationMessages.messageRequired);
    } else if (formData.message.trim().length < 10) {
      newErrors.message = t(validationMessages.messageMinLength);
    }

    if (!formData.privacy) {
      newErrors.privacy = t(validationMessages.privacyRequired);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  const handleChange = useCallback(
    (field: keyof FormData, value: string | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      // Clear error when user starts typing
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors]
  );

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!validate()) return;

      // TODO: Connect to backend API
      console.log('Form submitted:', formData);

      setSubmitState('loading');
      setTimeout(() => {
        setSubmitState('success');
      }, 1500);
    },
    [validate, formData]
  );

  return (
    <div className="min-h-[100dvh]">
      {/* ═══════════ Hero ═══════════ */}
      <section className="relative flex h-[45vh] min-h-[340px] items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/contact-bg.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-deep-ink/55" />
        </div>

        <div className="relative z-10 px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] as [number, number, number, number] }}
            className="font-noto-sans text-xs font-medium uppercase tracking-[0.15em] text-warm-gold"
          >
            CONTACT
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
            {t(contactTrans.heroTitle)}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.35,
              ease: [0, 0, 0.2, 1] as [number, number, number, number],
            }}
            className="mt-4 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-parchment/60"
          >
            {t(contactTrans.heroSubtitle)}
          </motion.p>
        </div>
      </section>

      {/* ═══════════ Contact Form + Info ═══════════ */}
      <section className="bg-parchment py-16 lg:py-24" id="contact-form">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-16 lg:flex-row lg:gap-16">
            {/* ─── Form Side ─── */}
            <div className="flex-1 lg:w-[60%]">
              <ScrollReveal>
                <p className="font-noto-sans text-xs font-medium uppercase tracking-[0.15em] text-warm-gold">
                  {t(contactTrans.formSectionLabel)}
                </p>
                <h2 className="mt-3 font-noto-serif text-3xl font-medium leading-[1.3] tracking-[0.04em] text-ink">
                  {t(contactTrans.formHeading)}
                </h2>
                <p className="mt-2 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
                  {t(contactTrans.formDescription)}
                </p>
              </ScrollReveal>

              <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                {/* Name */}
                <ScrollReveal delay={0.3}>
                  <div>
                    <label htmlFor="name" className="mb-2 block font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-ink">
                      {t(contactTrans.labelName)} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder={t(contactTrans.placeholderName)}
                      className={`w-full rounded bg-transparent px-4 py-3.5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-ink outline-none transition-all duration-300 placeholder:text-warm-gray/50 focus:border-warm-gold focus:shadow-glow-gold ${
                        errors.name ? 'border border-red-500' : 'border border-stone-custom'
                      }`}
                      aria-required="true"
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                    <AnimatePresence>
                      {errors.name && (
                        <motion.p
                          id="name-error"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.name}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Email */}
                <ScrollReveal delay={0.38}>
                  <div>
                    <label htmlFor="email" className="mb-2 block font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-ink">
                      {t(contactTrans.labelEmail)} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder={t(contactTrans.placeholderEmail)}
                      className={`w-full rounded bg-transparent px-4 py-3.5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-ink outline-none transition-all duration-300 placeholder:text-warm-gray/50 focus:border-warm-gold focus:shadow-glow-gold ${
                        errors.email ? 'border border-red-500' : 'border border-stone-custom'
                      }`}
                      aria-required="true"
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p
                          id="email-error"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Phone */}
                <ScrollReveal delay={0.46}>
                  <div>
                    <label htmlFor="phone" className="mb-2 block font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-ink">
                      {t(contactTrans.labelPhone)}
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder={t(contactTrans.placeholderPhone)}
                      className={`w-full rounded bg-transparent px-4 py-3.5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-ink outline-none transition-all duration-300 placeholder:text-warm-gray/50 focus:border-warm-gold focus:shadow-glow-gold ${
                        errors.phone ? 'border border-red-500' : 'border border-stone-custom'
                      }`}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                    />
                    <AnimatePresence>
                      {errors.phone && (
                        <motion.p
                          id="phone-error"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.phone}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Subject (Select) */}
                <ScrollReveal delay={0.54}>
                  <div>
                    <label htmlFor="subject" className="mb-2 block font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-ink">
                      {t(contactTrans.labelSubject)} <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      className={`w-full appearance-none rounded bg-transparent px-4 py-3.5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-ink outline-none transition-all duration-300 focus:border-warm-gold focus:shadow-glow-gold ${
                        errors.subject ? 'border border-red-500' : 'border border-stone-custom'
                      } ${!formData.subject ? 'text-warm-gray/50' : ''}`}
                      aria-required="true"
                      aria-describedby={errors.subject ? 'subject-error' : undefined}
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B6560' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                        backgroundPosition: 'right 0.75rem center',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '1.25rem',
                        paddingRight: '2.5rem',
                      }}
                    >
                      <option value="" disabled>
                        {t(contactTrans.placeholderSubject)}
                      </option>
                      {inquiryTypesData.map((type, i) => (
                        <option key={i} value={t(type)}>
                          {t(type)}
                        </option>
                      ))}
                    </select>
                    <AnimatePresence>
                      {errors.subject && (
                        <motion.p
                          id="subject-error"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.subject}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Message */}
                <ScrollReveal delay={0.62}>
                  <div>
                    <label htmlFor="message" className="mb-2 block font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-ink">
                      {t(contactTrans.labelMessage)} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={6}
                      value={formData.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      placeholder={t(contactTrans.placeholderMessage)}
                      className={`w-full resize-none rounded bg-transparent px-4 py-3.5 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-ink outline-none transition-all duration-300 placeholder:text-warm-gray/50 focus:border-warm-gold focus:shadow-glow-gold ${
                        errors.message ? 'border border-red-500' : 'border border-stone-custom'
                      }`}
                      aria-required="true"
                      aria-describedby={errors.message ? 'message-error' : undefined}
                    />
                    <AnimatePresence>
                      {errors.message && (
                        <motion.p
                          id="message-error"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Privacy Checkbox */}
                <ScrollReveal delay={0.7}>
                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={formData.privacy}
                        onChange={(e) => handleChange('privacy', e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-warm-gold"
                        aria-required="true"
                      />
                      <span className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray">
                        {t(contactTrans.privacyPrefix)}
                        <Link
                          to="/privacy"
                          target="_blank"
                          className="ml-1 text-warm-gold underline underline-offset-2 transition-colors duration-200 hover:text-warm-gold/80"
                        >
                          {t(contactTrans.privacyLink)}
                        </Link>
                      </span>
                    </label>
                    <AnimatePresence>
                      {errors.privacy && (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-1 overflow-hidden font-noto-sans text-xs text-red-500"
                        >
                          {errors.privacy}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>

                {/* Submit Button */}
                <ScrollReveal delay={0.78}>
                  <button
                    type="submit"
                    disabled={submitState !== 'idle'}
                    className={`flex w-full items-center justify-center gap-2 rounded-full py-4 font-noto-sans text-sm font-medium tracking-[0.08em] transition-all duration-500 ${
                      submitState === 'success'
                        ? 'bg-sage text-white'
                        : 'bg-warm-gold text-deep-ink hover:bg-warm-gold/90 hover:shadow-glow-gold disabled:opacity-70'
                    }`}
                  >
                    {submitState === 'idle' && t(contactTrans.submitIdle)}
                    {submitState === 'loading' && (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t(contactTrans.submitLoading)}
                      </>
                    )}
                    {submitState === 'success' && (
                      <>
                        <Check className="h-4 w-4" />
                        {t(contactTrans.submitSuccess)}
                      </>
                    )}
                  </button>
                </ScrollReveal>
              </form>
            </div>

            {/* ─── Info Side ─── */}
            <div className="lg:w-[40%]">
              <ScrollReveal delay={0.4}>
                <h3 className="font-noto-serif text-2xl font-medium leading-[1.35] tracking-[0.03em] text-ink">
                  {t(contactTrans.contactInfoHeading)}
                </h3>
              </ScrollReveal>

              <div className="mt-8 space-y-8">
                {/* Address */}
                <ScrollReveal delay={0.52}>
                  <div className="flex gap-4">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-warm-gold" />
                    <div>
                      <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gold">
                        {t(contactTrans.labelAddress)}
                      </p>
                      <p className="mt-1 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
                        {t(contactTrans.addressValue)}
                      </p>
                      <p className="mt-1 font-noto-sans text-xs tracking-[0.05em] text-sage">
                        {t(contactTrans.addressNote)}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Email */}
                <ScrollReveal delay={0.64}>
                  <div className="flex gap-4">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-warm-gold" />
                    <div>
                      <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gold">
                        {t(contactTrans.labelEmailBox)}
                      </p>
                      <p className="mt-1 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
                        {t(contactTrans.emailValue)}
                      </p>
                      <p className="mt-1 font-noto-sans text-xs tracking-[0.05em] text-sage">
                        {t(contactTrans.emailNote)}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Phone */}
                <ScrollReveal delay={0.76}>
                  <div className="flex gap-4">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-warm-gold" />
                    <div>
                      <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gold">
                        {t(contactTrans.labelPhoneBox)}
                      </p>
                      <p className="mt-1 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
                        {t(contactTrans.phoneValue)}
                      </p>
                      <p className="mt-1 font-noto-sans text-xs tracking-[0.05em] text-sage">
                        {t(contactTrans.phoneNote)}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>

                {/* Business Hours */}
                <ScrollReveal delay={0.88}>
                  <div className="flex gap-4">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-warm-gold" />
                    <div>
                      <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gold">
                        {t(contactTrans.labelHours)}
                      </p>
                      <p className="mt-1 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
                        {t(contactTrans.hoursValue)}
                      </p>
                      <p className="mt-1 font-noto-sans text-xs tracking-[0.05em] text-sage">
                        {t(contactTrans.hoursNote)}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              </div>

              {/* Divider */}
              <div className="my-8 h-px bg-stone-custom" />

              {/* Quick Links */}
              <ScrollReveal delay={1.0}>
                <p className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gold">
                  {t(contactTrans.quickLinksHeading)}
                </p>
                <nav className="mt-3 flex flex-col gap-3">
                  <Link
                    to="/privacy"
                    className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray transition-colors duration-200 hover:text-warm-gold"
                  >
                    {t(contactTrans.linkPrivacy)}
                  </Link>
                  <Link
                    to="/disclaimer"
                    className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray transition-colors duration-200 hover:text-warm-gold"
                  >
                    {t(contactTrans.linkDisclaimer)}
                  </Link>
                  <Link
                    to="/about"
                    className="font-noto-sans text-sm leading-[1.7] tracking-[0.01em] text-warm-gray transition-colors duration-200 hover:text-warm-gold"
                  >
                    {t(contactTrans.linkAbout)}
                  </Link>
                </nav>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ Map Placeholder ═══════════ */}
      <section className="border-y border-stone-custom/50 bg-blush/20" id="map">
        <div className="flex h-[200px] flex-col items-center justify-center md:h-[300px]">
          <ScrollReveal>
            <Map className="mb-3 h-12 w-12 text-warm-gold/40" />
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-warm-gray">
              {t(contactTrans.mapLoading)}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p className="mt-1 font-noto-sans text-xs tracking-[0.05em] text-warm-gray/60">
              {t(contactTrans.mapNote)}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════════ FAQ Preview ═══════════ */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[800px] px-6">
          <div className="mb-10 text-center">
            <ScrollReveal>
              <p className="font-noto-sans text-xs font-medium uppercase tracking-[0.15em] text-warm-gold">
                FAQ
              </p>
              <h3 className="mt-3 font-noto-serif text-2xl font-medium leading-[1.35] tracking-[0.03em] text-ink">
                {t(contactTrans.faqLabel)}
              </h3>
            </ScrollReveal>
          </div>

          <div>
            {faqItemsData.map((item, index) => (
              <FaqAccordionItem
                key={index}
                item={item}
                index={index}
                isOpen={openFaqIndex === index}
                onToggle={() =>
                  setOpenFaqIndex((prev) => (prev === index ? null : index))
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CTA Banner ═══════════ */}
      <section className="bg-deep-ink py-14 lg:py-16">
        <div className="mx-auto max-w-[800px] px-6 text-center">
          <ScrollReveal>
            <h4 className="font-noto-serif text-xl font-medium leading-[1.35] tracking-[0.03em] text-parchment md:text-2xl">
              {t(contactTrans.ctaHeading)}
            </h4>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="mt-2 font-noto-sans text-base leading-[1.8] tracking-[0.02em] text-parchment/60">
              {t(contactTrans.ctaSubtext)}
            </p>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
