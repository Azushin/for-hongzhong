import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { Shield, FileText, Mail, Phone } from 'lucide-react';
import { useT, tr } from '../hooks/useT';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

/* ---------- module-level translations ---------- */
const privacyT = {
  heroTitle: tr('プライバシーポリシー', '隐私政策', 'Privacy Policy'),
  lastUpdated: tr('最終更新日：2025年1月', '最后更新日期：2025年1月', 'Last Updated: January 2025'),

  alertText: tr(
    '本プライバシーポリシーは、鴻衷株式会社が個人情報を収集・使用・保護する方法を説明します。当社のサービスを利用することで、本ポリシーの内容に同意したものとみなされます。',
    '本隐私政策说明了鸿衷株式会社如何收集、使用和保护您的个人信息。使用我们的服务即表示您同意本政策的内容。',
    'This Privacy Policy explains how Hongzhong Co., Ltd. collects, uses, and protects your personal information. By using our services, you agree to the terms of this policy.'
  ),

  mainTitle: tr('プライバシーポリシー', '隐私政策', 'Privacy Policy'),

  introText: tr(
    '鴻衷株式会社（以下「鴻衷」または「当社」といいます）は、お客様のプライバシー保護を最優先事項としております。本プライバシーポリシーは、当社がお客様の個人情報をどのように収集・使用・保護・処理するかを説明するものです。当社のサービスをご利用いただく前に、本ポリシーをよくお読みください。',
    '鸿衷株式会社（以下简称"鸿衷"或"我们"）高度重视您的隐私保护。本隐私政策旨在向您说明我们如何收集、使用、保护和处理您的个人信息。请您在使用我们的服务前仔细阅读本政策。',
    'Hongzhong Co., Ltd. (hereinafter referred to as "Hongzhong" or "we") places the highest priority on protecting your privacy. This Privacy Policy explains how we collect, use, protect, and process your personal information. Please read this policy carefully before using our services.'
  ),

  /* Section 1 - 情報収集 */
  section1Title: tr('1. 情報の収集', '1. 信息收集', '1. Information Collection'),
  section1Intro: tr('以下の種類の情報を収集する場合があります：', '我们可能收集以下类型的信息：', 'We may collect the following types of information:'),
  section1Label1: tr('お客様が提供する情報：', '您主动提供的信息：', 'Information you provide voluntarily:'),
  section1Desc1: tr(
    'お名前、連絡先、メールアドレス、健康相談内容など、フォームへの記入、予約相談、または当社とのコミュニケーション時に提供される情報。',
    '包括姓名、联系方式、电子邮箱、健康咨询内容等，当您填写表单、预约咨询或与我们沟通时提供的信息。',
    'Name, contact information, email address, health consultation content, and other information you provide when filling out forms, booking consultations, or communicating with us.'
  ),
  section1Label2: tr('自動収集される情報：', '自动收集的信息：', 'Automatically collected information:'),
  section1Desc2: tr(
    'IPアドレス、ブラウザの種類、オペレーティングシステム、アクセス時間、閲覧ページ、クリックストリームなど、ログファイルおよび追跡技術を通じて自動的に収集される情報。',
    '包括IP地址、浏览器类型、操作系统、访问时间、浏览页面、点击流向等通过日志文件和追踪技术自动收集的信息。',
    'IP address, browser type, operating system, access time, pages viewed, clickstream, and other information automatically collected through log files and tracking technologies.'
  ),
  section1Label3: tr('Cookieおよび類似技術による情報：', 'Cookie和类似技术收集的信息：', 'Information collected via Cookies and similar technologies:'),
  section1Desc3: tr(
    '閲覧体験の改善、設定の記憶、およびウェブサイトトラフィックの分析を目的として使用されます。',
    '用于改善您的浏览体验、记住您的偏好设置及分析网站流量。',
    'Used to improve your browsing experience, remember your preferences, and analyze website traffic.'
  ),

  /* Section 2 - 情報の使用 */
  section2Title: tr('2. 情報の使用', '2. 信息使用', '2. Information Use'),
  section2Intro: tr('収集した情報は以下の目的のみに使用されます：', '我们收集的信息仅用于以下目的：', 'The information we collect is used only for the following purposes:'),
  section2Item1: tr('健康相談および関連サービスの提供、ご予約リクエストの処理', '为您提供健康咨询和相关服务，处理您的预约请求', 'To provide health consultation and related services, and process your appointment requests'),
  section2Item2: tr('お客様のご質問、リクエスト、フィードバックへの対応', '回复您的咨询、请求和反馈', 'To respond to your inquiries, requests, and feedback'),
  section2Item3: tr('サービス品質とユーザーエクスペリエンスの向上', '改进我们的服务质量和用户体验', 'To improve our service quality and user experience'),
  section2Item4: tr('お客様が同意されたサービス情報、健康ニュース、イベント通知の送信', '发送您同意接收的服务信息、健康资讯和活动通知', 'To send service information, health news, and event notifications you have agreed to receive'),
  section2Item5: tr('データ分析と研究の実施により、サービス内容の最適化', '进行数据分析和研究，以优化我们的服务内容', 'To conduct data analysis and research to optimize our service content'),
  section2Item6: tr('法令の遵守および当社の正当な権益の保護', '遵守法律法规要求和保护我们的合法权益', 'To comply with legal requirements and protect our legitimate rights and interests'),

  /* Section 3 - 情報保護 */
  section3Title: tr('3. 情報の保護', '3. 信息保护', '3. Information Protection'),
  section3Intro: tr(
    '当社は、不正アクセス、使用、改変、漏洩、または破壊からお客様の個人情報を保護するため、適切な技術的および組織的対策を講じています。これらの対策には以下が含まれますが、これらに限定されません：',
    '我们采用适当的技术和组织措施保护您的个人信息，防止未经授权的访问、使用、修改、泄露或破坏。这些措施包括但不限于：',
    'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, use, modification, disclosure, or destruction. These measures include, but are not limited to:'
  ),
  section3Item1: tr('すべてのデータ転送にSSL/TLS暗号化技術を使用', '所有数据传输均使用SSL/TLS加密技术', 'All data transmission uses SSL/TLS encryption technology'),
  section3Item2: tr('個人情報へのアクセス権限を厳格に制限', '严格限制员工访问个人信息的权限', 'Strictly limiting employee access to personal information'),
  section3Item3: tr('定期的なセキュリティレビューおよびリスク評価の実施', '定期进行安全审查和风险评估', 'Conducting regular security reviews and risk assessments'),
  section3Item4: tr('第三者サービスプロバイダーとの機密保持契約の締結', '与第三方服务提供商签订保密协议', 'Entering into confidentiality agreements with third-party service providers'),

  /* Section 4 - 情報共有 */
  section4Title: tr('4. 情報の共有', '4. 信息共享', '4. Information Sharing'),
  section4Intro: tr(
    '当社はお客様のプライバシーを重視し、いかなる第三者にもお客様の個人情報を販売、貸与、または共有することはありません。以下の特定の場合に限り、情報を開示する場合があります：',
    '我们重视您的隐私，不会向任何第三方出售、出租或共享您的个人信息。仅在以下特定情况下，我们可能披露您的信息：',
    'We value your privacy and will not sell, rent, or share your personal information with any third party. We may disclose your information only in the following specific circumstances:'
  ),
  section4Item1: tr('お客様の明示的な同意を得た場合', '获得您的明确同意', 'With your explicit consent'),
  section4Item2: tr('法令の要求または政府機関の合法的な要求がある場合', '法律法规要求或政府机关的合法要求', 'When required by law or legitimate request from government authorities'),
  section4Item3: tr(
    '当社の正当な権益を保護するために必要な場合（詐欺またはセキュリティ問題を含むがこれに限定されない）',
    '为保护我们的合法权益所必需，例如在涉及欺诈或安全问题时',
    'When necessary to protect our legitimate rights and interests, such as in cases involving fraud or security issues'
  ),
  section4Item4: tr(
    '信頼できるサービスプロバイダーとの協力時（サービス提供に必要な範囲に限定）、かつ機密保持義務の遵守を要求する場合',
    '与可信赖的服务提供商合作时（仅限于提供服务所必需的范围），且要求其遵守保密义务',
    'When cooperating with trusted service providers (limited to the scope necessary to provide services), and requiring them to comply with confidentiality obligations'
  ),

  /* Section 5 - Cookieポリシー */
  section5Title: tr('5. Cookie ポリシー', '5. Cookie 政策', '5. Cookie Policy'),
  section5P1: tr(
    '当社は、お客様の閲覧体験の向上、ウェブサイトトラフィックの分析、および設定の記憶のために、Cookieおよび類似技術を使用しています。',
    '我们使用Cookie和类似技术来改善您的浏览体验、分析网站流量和记住您的偏好设置。',
    'We use cookies and similar technologies to improve your browsing experience, analyze website traffic, and remember your preferences.'
  ),
  section5P2: tr(
    'Cookieは、お客様の閲覧習慣と設定を記録するためにデバイスに保存される小さなテキストファイルです。お客様はブラウザ設定でCookieの設定を管理でき、Cookieの無効化またはCookie送信時の通知を受けることができます。ただし、Cookieを無効にすると、当社ウェブサイトの一部機能の使用に影響を及ぼす可能性があることにご注意ください。',
    'Cookie是存储在您设备上的小型文本文件，用于记录您的浏览习惯和偏好。您可以通过浏览器设置管理Cookie偏好，包括禁用Cookie或当Cookie被发送时接收通知。但请注意，禁用Cookie可能影响您使用我们网站的某些功能。',
    'Cookies are small text files stored on your device to record your browsing habits and preferences. You can manage cookie preferences through your browser settings, including disabling cookies or receiving notifications when cookies are sent. Please note that disabling cookies may affect certain features of our website.'
  ),
  section5P3: tr(
    '当社が使用するCookieの種類には以下が含まれます：必須Cookie（ウェブサイトの基本機能を確保）、設定Cookie（お客様の設定と選択を記憶）、統計Cookie（訪問者がウェブサイトとどのように相互作用するかを理解するのに役立つ）、およびマーケティングCookie（関連性の高い広告コンテンツの提供に使用）。',
    '我们使用的Cookie类型包括：必要Cookie（确保网站基本功能运行）、偏好Cookie（记住您的设置和选择）、统计Cookie（帮助我们了解访客如何与网站互动）和营销Cookie（用于提供相关广告内容）。',
    'The types of cookies we use include: Essential cookies (to ensure basic website functionality), Preference cookies (to remember your settings and choices), Statistics cookies (to help us understand how visitors interact with the website), and Marketing cookies (used to deliver relevant advertising content).'
  ),

  /* Section 6 - ユーザーの権利 */
  section6Title: tr('6. お客様の権利', '6. 您的权利', '6. Your Rights'),
  section6Intro: tr(
    '適用されるデータ保護法に基づき、お客様の個人情報に関して以下の権利を有します：',
    '根据适用的数据保护法律，您对个人信息享有以下权利：',
    'Under applicable data protection laws, you have the following rights regarding your personal information:'
  ),
  section6Label1: tr('アクセス権：', '访问权：', 'Right to Access:'),
  section6Desc1: tr('当社が保有するお客様に関する個人情報の閲覧をリクエストする権利があります。', '您有权请求查看我们持有的关于您的个人信息。', 'You have the right to request to view the personal information we hold about you.'),
  section6Label2: tr('訂正権：', '更正权：', 'Right to Rectification:'),
  section6Desc2: tr('不正確または不完全な個人情報の訂正を当社に要求する権利があります。', '您有权要求我们更正不准确或不完整的个人信息。', 'You have the right to request that we correct inaccurate or incomplete personal information.'),
  section6Label3: tr('削除権：', '删除权：', 'Right to Erasure:'),
  section6Desc3: tr('特定の条件下で、お客様の個人情報の削除を当社に要求する権利があります。', '在特定条件下，您有权要求我们删除您的个人信息。', 'Under certain conditions, you have the right to request that we delete your personal information.'),
  section6Label4: tr('同意の撤回権：', '撤回同意权：', 'Right to Withdraw Consent:'),
  section6Desc4: tr('以前に付与された同意をいつでも撤回する権利があります。', '您有权随时撤回之前给予的同意。', 'You have the right to withdraw previously given consent at any time.'),
  section6Label5: tr('処理制限権：', '限制处理权：', 'Right to Restrict Processing:'),
  section6Desc5: tr('特定の条件下で、お客様の個人情報の処理を当社に制限するよう要求する権利があります。', '在特定条件下，您有权要求我们限制对您个人信息的处理。', 'Under certain conditions, you have the right to request that we restrict the processing of your personal information.'),
  section6Label6: tr('異議申し立て権：', '反对权：', 'Right to Object:'),
  section6Desc6: tr('お客様の個人情報の処理に対して異議を申し立てる権利があります。', '您有权反对我们处理您的个人信息。', 'You have the right to object to our processing of your personal information.'),
  section6Closing: tr(
    '上記の権利を行使するには、以下の連絡先を通じて当社までご連絡ください。当社は合理的な期間内にご要望にお応えします。',
    '如需行使上述权利，请通过以下联系方式与我们取得联系。我们将在合理时间内响应您的请求。',
    'To exercise these rights, please contact us through the contact information below. We will respond to your request within a reasonable time.'
  ),

  /* Section 7 - お問い合わせ */
  section7Title: tr('7. お問い合わせ', '7. 联系我们', '7. Contact Us'),
  section7Intro: tr(
    '本プライバシーポリシーについてご質問、ご意見、またはリクエストがある場合、または個人情報の権利を行使したい場合は、以下の方法で当社までご連絡ください：',
    '如您对本隐私政策有任何疑问、意见或请求，或希望行使您的个人信息权利，请通过以下方式联系我们：',
    'If you have any questions, comments, or requests about this Privacy Policy, or wish to exercise your personal information rights, please contact us through the following methods:'
  ),
  section7Response: tr(
    'お客様のリクエストを受領後15営業日以内に回答いたします。当社の回答にご満足いただけない場合は、関連するデータ保護監督機関に苦情を申し立てる権利を有します。',
    '我们将在收到您的请求后15个工作日内予以回复。如您对我们的回复不满意，您有权向相关数据保护监管机构投诉。',
    'We will respond to your request within 15 business days of receipt. If you are not satisfied with our response, you have the right to file a complaint with the relevant data protection supervisory authority.'
  ),

  /* Related links */
  relatedLinksLabel: tr('その他の法的文書：', '其他法律文件：', 'Other Legal Documents:'),
  linkDisclaimer: tr('免責事項', '免责声明', 'Disclaimer'),
  linkContact: tr('お問い合わせ', '联系我们', 'Contact Us'),
};

export default function Privacy() {
  const t = useT();
  const shouldReduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);

  const getTransition = (delay: number = 0) => ({
    duration: shouldReduceMotion ? 0 : 0.8,
    delay: shouldReduceMotion ? 0 : delay,
    ease: [0, 0, 0.2, 1] as [number, number, number, number],
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-[100dvh]">
      {/* ===== Page Header ===== */}
      <section
        className="relative flex items-center justify-center bg-[#0F0D0A]"
        style={{ minHeight: '30vh' }}
      >
        <div className="text-center px-4">
          <motion.span
            className="block font-['Noto_Sans_SC',sans-serif] text-[11px] font-medium tracking-[0.15em] text-[#C4A35A] uppercase mb-4"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={getTransition(0)}
          >
            LEGAL
          </motion.span>
          <motion.h1
            className="font-['Noto_Serif_SC',serif] text-[32px] md:text-[48px] font-normal leading-[1.2] tracking-[0.06em] text-[#F7F3ED]"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={getTransition(0.1)}
          >
            {t(privacyT.heroTitle)}
          </motion.h1>
          <motion.p
            className="font-['Noto_Sans_SC',sans-serif] text-[13px] md:text-[14px] leading-[1.7] tracking-[0.01em] text-[#F7F3ED]/40 mt-3"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={getTransition(0.2)}
          >
            {t(privacyT.lastUpdated)}
          </motion.p>
        </div>
      </section>

      {/* ===== Policy Content ===== */}
      <section className="bg-[#F7F3ED] pt-20 pb-[120px]" ref={contentRef}>
        <motion.div
          className="max-w-[800px] mx-auto px-6"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Alert Box */}
          <motion.div
            className="bg-[#C4A35A]/[0.08] border-l-4 border-[#C4A35A] rounded p-5 md:p-6 mb-12 flex gap-4 items-start"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            <Shield className="w-5 h-5 text-[#C4A35A] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
            <p className="font-['Noto_Sans_SC',sans-serif] text-[13px] md:text-[14px] leading-[1.7] tracking-[0.01em] text-[#6B6560] font-medium">
              {t(privacyT.alertText)}
            </p>
          </motion.div>

          {/* Main Content */}
          <motion.h2
            className="font-['Noto_Serif_SC',serif] text-[26px] md:text-[36px] font-medium leading-[1.3] tracking-[0.04em] text-[#1A1814] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            {t(privacyT.mainTitle)}
          </motion.h2>

          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-12"
            variants={fadeUp}
            transition={getTransition(0.1)}
          >
            <p className="mb-4">
              {t(privacyT.introText)}
            </p>
          </motion.div>

          {/* Section 1 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section1Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">{t(privacyT.section1Intro)}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section1Label1)}</span>
                {t(privacyT.section1Desc1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section1Label2)}</span>
                {t(privacyT.section1Desc2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section1Label3)}</span>
                {t(privacyT.section1Desc3)}
              </li>
            </ul>
          </motion.div>

          {/* Section 2 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section2Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">{t(privacyT.section2Intro)}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item1)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item2)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item3)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item4)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item5)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section2Item6)}</li>
            </ul>
          </motion.div>

          {/* Section 3 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section3Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">
              {t(privacyT.section3Intro)}
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section3Item1)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section3Item2)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section3Item3)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section3Item4)}</li>
            </ul>
          </motion.div>

          {/* Section 4 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section4Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">
              {t(privacyT.section4Intro)}
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section4Item1)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section4Item2)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section4Item3)}</li>
              <li className="marker:text-[#7A8B6F]">{t(privacyT.section4Item4)}</li>
            </ul>
          </motion.div>

          {/* Section 5 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section5Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">
              {t(privacyT.section5P1)}
            </p>
            <p className="mb-4">
              {t(privacyT.section5P2)}
            </p>
            <p>
              {t(privacyT.section5P3)}
            </p>
          </motion.div>

          {/* Section 6 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section6Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">{t(privacyT.section6Intro)}</p>
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label1)}</span>
                {t(privacyT.section6Desc1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label2)}</span>
                {t(privacyT.section6Desc2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label3)}</span>
                {t(privacyT.section6Desc3)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label4)}</span>
                {t(privacyT.section6Desc4)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label5)}</span>
                {t(privacyT.section6Desc5)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                <span className="font-medium text-[#1A1814]">{t(privacyT.section6Label6)}</span>
                {t(privacyT.section6Desc6)}
              </li>
            </ul>
            <p className="mt-4">
              {t(privacyT.section6Closing)}
            </p>
          </motion.div>

          {/* Section 7 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(privacyT.section7Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560]"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p className="mb-4">
              {t(privacyT.section7Intro)}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mt-6">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C4A35A]" strokeWidth={1.5} />
                <span>privacy@hongzhong.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C4A35A]" strokeWidth={1.5} />
                <span>+86 xxx xxxx xxxx</span>
              </div>
            </div>
            <p className="mt-6 text-[13px] text-[#6B6560]/70">
              {t(privacyT.section7Response)}
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== Related Links ===== */}
      <section className="bg-white py-10">
        <div className="max-w-[800px] mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2 font-['Noto_Sans_SC',sans-serif] text-[14px] leading-[1.7] tracking-[0.01em] text-[#6B6560]">
            <FileText className="w-4 h-4 text-[#8B7355] mr-1" strokeWidth={1.5} />
            <span>{t(privacyT.relatedLinksLabel)}</span>
            <Link
              to="/disclaimer"
              className="text-[#C4A35A] hover:underline transition-all duration-300"
            >
              {t(privacyT.linkDisclaimer)}
            </Link>
            <span className="text-[#D4CFC6]">|</span>
            <Link
              to="/contact"
              className="text-[#C4A35A] hover:underline transition-all duration-300"
            >
              {t(privacyT.linkContact)}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
