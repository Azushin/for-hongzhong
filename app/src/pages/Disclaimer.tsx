import { useEffect } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, FileText, Phone } from 'lucide-react';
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
const disclaimerT = {
  heroTitle: tr('免責事項', '免责声明', 'Disclaimer'),
  heroSubtitle: tr('当社のサービスをご利用いただく前に、よくお読みください。', '请在使用我们的服务前仔细阅读', 'Please read carefully before using our services'),

  alertText: tr(
    '本免責事項は法的効力を有します。鴻衷株式会社のサービスを利用することで、本声明の全文を読み、理解し、同意したものとみなされます。',
    '本免责声明具有法律效力。使用鸿衷株式会社的服务即表示您已阅读、理解并同意本声明的全部内容。',
    'This disclaimer has legal effect. By using the services of Hongzhong Co., Ltd., you are deemed to have read, understood, and agreed to all the contents of this statement.'
  ),

  mainTitle: tr('免責事項', '免责声明', 'Disclaimer'),

  /* Section 1 - サービス性質の声明 */
  section1Title: tr('1. サービスの性質について', '1. 服务性质声明', '1. Service Nature Statement'),
  section1Content: tr(
    '鴻衷株式会社が提供するすべてのサービス（健康相談、ライフスタイル指導、ウェルネス体験、製品販売、越境医療仲介等を含むがこれらに限定されない）は、補助的な健康管理サービスであり、医療診断、治療、または処方を構成するものではありません。当社のサービスは、お客様の健康状態の維持・改善を支援し、非薬物的な自然療法の理念を実践することを目的としていますが、専門医療機関の診断および治療に代わるものではありません。',
    '鸿衷株式会社提供的所有服务（包括但不限于健康咨询、生活方式指导、养生调理体验、产品销售、跨境医疗中介等）均为辅助性健康管理服务，不构成医疗诊断、治疗或处方。我们的服务旨在协助客户维护和改善健康状况，践行非药物自然养生理念，但不能替代专业医疗机构的诊断和治疗。',
    'All services provided by Hongzhong Co., Ltd. (including but not limited to health consultation, lifestyle guidance, wellness experiences, product sales, and cross-border medical intermediary services) are auxiliary health management services and do not constitute medical diagnosis, treatment, or prescription. Our services are designed to assist clients in maintaining and improving their health and practicing non-pharmacological natural wellness concepts, but they cannot replace the diagnosis and treatment of professional medical institutions.'
  ),

  /* Section 2 - 健康相談の声明 */
  section2Title: tr('2. 健康相談について', '2. 健康咨询声明', '2. Health Consultation Statement'),
  section2Item1: tr(
    '当社が提供する健康相談アドバイスは、お客様が提供する健康情報と当社の専門知識に基づくものです',
    '我们提供的健康咨询建议基于客户提供的健康信息和我们的专业知识',
    'The health consultation advice we provide is based on the health information provided by clients and our professional expertise'
  ),
  section2Item2: tr(
    'お客様は健康関連情報を正直に提供する必要があり、情報の不実により生じた結果はお客様自身の責任となります',
    '客户应如实提供健康相关信息，因信息不实导致的后果由客户自行承担',
    'Clients should provide health-related information truthfully, and any consequences arising from false information shall be borne by the client'
  ),
  section2Item3: tr(
    '疾病の症状や健康上の懸念がある場合は、まず専門医療機関にご相談ください',
    '如客户有任何疾病症状或健康疑虑，应首先咨询专业医疗机构',
    'If you have any disease symptoms or health concerns, you should first consult a professional medical institution'
  ),
  section2Item4: tr(
    '当社のアドバイスは参考用であり、お客様は自身の状況に応じて健康上の判断を行ってください',
    '我们的建议仅供参考，客户应根据自身情况做出健康决策',
    'Our advice is for reference only, and clients should make health decisions based on their own circumstances'
  ),
  section2Item5: tr(
    'お客様本人にお会いしない状況では、具体的な診断や治療方針を立てることはありません',
    '我们不会在未见到客户本人的情况下做出具体的诊断或治疗方案',
    'We will not make specific diagnoses or treatment plans without meeting the client in person'
  ),

  /* Section 3 - 製品の声明 */
  section3Title: tr('3. 製品について', '3. 产品声明', '3. Product Statement'),
  section3Item1: tr(
    '鴻衷が販売する健康食品、サプリメント等の製品は一般健康食品であり、疾病治療の効果はありません',
    '鸿衷销售的养生食品、保健品等产品为一般健康食品，不具疾病治疗功能',
    'The health foods, supplements, and other products sold by Hongzhong are general health foods and do not have disease treatment functions'
  ),
  section3Item2: tr(
    '製品の効果の説明は、従来の使用経験および関連研究に基づくものであり、個人の効果には差異がある場合があります',
    '产品功效描述基于传统使用经验和相关研究，个体效果可能因人而异',
    'Product efficacy descriptions are based on traditional use experience and related research, and individual results may vary'
  ),
  section3Item3: tr(
    '妊娠中・授乳中の女性、慢性病患者、および現在投薬中の方は、使用前に医師にご相談ください',
    '孕妇、哺乳期女性、慢性病患者及正在服用药物者，使用前应咨询医生',
    'Pregnant women, breastfeeding women, patients with chronic diseases, and those currently taking medication should consult a doctor before use'
  ),
  section3Item4: tr(
    '製品は医薬品の代替ではなく、いかなる疾病の診断、治療、治癒、または予防を目的とするものではありません',
    '产品不能替代药物，不能用于诊断、治疗、治愈或预防任何疾病',
    'Products are not a substitute for drugs and are not intended to diagnose, treat, cure, or prevent any disease'
  ),
  section3Item5: tr(
    '製品の説明に従ってご使用いただき、推奨用量を超えないでください',
    '请按照产品说明使用，不要超过推荐用量',
    'Please use the product according to the instructions and do not exceed the recommended dosage'
  ),

  /* Section 4 - 越境医療の声明 */
  section4Title: tr('4. 越境医療について', '4. 跨境医疗声明', '4. Cross-border Medical Statement'),
  section4Item1: tr(
    '越境医療仲介サービスは、法令で許可された範囲内でのみ展開されます',
    '跨境医疗中介服务仅在法律法规允许的范围内开展',
    'Cross-border medical intermediary services are only carried out within the scope permitted by laws and regulations'
  ),
  section4Item2: tr(
    '具体的な医療方針は、関連国・地域の専門医師による評価と確認が必要です',
    '具体医疗方案需经相关国家/地区的专业医生评估和确认',
    'Specific medical plans require evaluation and confirmation by professional doctors in the relevant country/region'
  ),
  section4Item3: tr(
    'お客様は、目的地の国・地域の医療規制を自己責任で理解し、遵守する必要があります',
    '客户应自行了解并遵守目的地国家/地区的医疗法规',
    'Clients should independently understand and comply with the medical regulations of the destination country/region'
  ),
  section4Item4: tr(
    '鴻衷は仲介サービスのみを提供し、医療機関の診断および治療結果について責任を負いません',
    '鸿衷仅提供中介服务，不对医疗机构的诊断和治疗结果承担责任',
    'Hongzhong only provides intermediary services and is not responsible for the diagnosis and treatment results of medical institutions'
  ),
  section4Item5: tr(
    '越境医療に関係する言語、文化、法律の差異は、お客様が自己評価し、自己責任で対応するものとします',
    '跨境医疗涉及的语言、文化、法律差异由客户自行评估和承担',
    'Language, cultural, and legal differences involved in cross-border medical care shall be assessed and borne by the client'
  ),

  /* Section 5 - 責任の制限 */
  section5Title: tr('5. 責任の制限', '5. 责任限制', '5. Liability Limitation'),
  section5Item1: tr(
    '法令で許可される最大限の範囲で、鴻衷は当社のサービスまたは製品の使用により生じたいかなる直接的または間接的な損失についても責任を負いません',
    '在法律允许的最大范围内，鸿衷不对因使用我们的服务或产品而造成的任何直接或间接损失承担责任',
    'To the maximum extent permitted by law, Hongzhong shall not be liable for any direct or indirect losses caused by the use of our services or products'
  ),
  section5Item2: tr(
    '不可抗力（自然災害、政府行為、サイバー攻撃等を含むがこれらに限定されない）により生じたサービスの中断またはデータの損失について、鴻衷は責任を負いません',
    '因不可抗力（包括但不限于自然灾害、政府行为、网络攻击等）导致的服务中断或数据损失，鸿衷不承担责任',
    'Hongzhong shall not be liable for service interruptions or data losses caused by force majeure (including but not limited to natural disasters, government actions, cyber attacks, etc.)'
  ),
  section5Item3: tr(
    '当社ウェブサイトのリンクを通じてアクセスする第三者ウェブサイトのコンテンツおよびサービスについて、鴻衷はいかなる責任も負いません',
    '通过我们网站链接访问的第三方网站的内容和服务，鸿衷不承担任何责任',
    'Hongzhong assumes no responsibility for the content and services of third-party websites accessed through links on our website'
  ),
  section5Item4: tr(
    'お客様が当社の専門的アドバイスに従わなかったことにより生じたいかなる結果も、お客様自身が責任を負うものとします',
    '客户因未遵循我们的专业建议而造成的任何后果，由客户自行承担',
    'Any consequences arising from the client\'s failure to follow our professional advice shall be borne by the client'
  ),

  /* Section 6 - 適用法令 */
  section6Title: tr('6. 適用法令', '6. 适用法律', '6. Applicable Law'),
  section6P1: tr(
    '本免責事項は中華人民共和国の法律に準拠します。本声明に起因し、または本声明に関連するいかなる紛争も、双方が友好的に協議して解決するものとします；協議が成立しない場合、いずれの当事者も管轄権を有する人民法院に訴訟を提起する権利を有します。',
    '本免责声明适用中华人民共和国法律。因本声明引起的或与本声明相关的任何争议，双方应友好协商解决；协商不成的，任何一方均有权向有管辖权的人民法院提起诉讼。',
    'This disclaimer shall be governed by the laws of the People\'s Republic of China. Any dispute arising from or in connection with this statement shall be resolved through friendly consultation between both parties; if no agreement can be reached, either party has the right to file a lawsuit with the competent people\'s court.'
  ),
  section6P2: tr(
    '当社は、本免責事項を随時修正する権利を保留します。修正後の声明は本ページに掲載され、引き続き当社のサービスを利用することで、修正後の声明に同意したものとみなされます。',
    '我们保留随时修改本免责声明的权利。修改后的声明将在本页面公布，继续使用我们的服务即表示您同意修改后的声明。',
    'We reserve the right to amend this disclaimer at any time. The amended statement will be published on this page, and continued use of our services constitutes your agreement to the amended statement.'
  ),

  /* Related links */
  relatedLinksLabel: tr('その他の法的文書：', '其他法律文件：', 'Other Legal Documents:'),
  linkPrivacy: tr('プライバシーポリシー', '隐私政策', 'Privacy Policy'),
  linkContact: tr('お問い合わせ', '联系我们', 'Contact Us'),

  /* Emergency notice */
  emergencyTitle: tr('緊急の医療状況の場合', '如遇紧急医疗状况', 'In Case of Emergency'),
  emergencyP1: tr('直ちに救急電話をダイヤルするか、最寄りの医療機関を受診してください', '请立即拨打急救电话或前往就近医疗机构就诊', 'Please call emergency services or go to the nearest medical facility immediately'),
  emergencyP2: tr('中国の救急電話：120', '中国急救电话：120', 'China Emergency: 120'),
};

export default function Disclaimer() {
  const t = useT();
  const shouldReduceMotion = useReducedMotion();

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
            {t(disclaimerT.heroTitle)}
          </motion.h1>
          <motion.p
            className="font-['Noto_Sans_SC',sans-serif] text-[13px] md:text-[14px] leading-[1.7] tracking-[0.01em] text-[#F7F3ED]/40 mt-3"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={getTransition(0.2)}
          >
            {t(disclaimerT.heroSubtitle)}
          </motion.p>
        </div>
      </section>

      {/* ===== Disclaimer Content ===== */}
      <section className="bg-[#F7F3ED] pt-20 pb-[120px]">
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
            <AlertTriangle className="w-5 h-5 text-[#C4A35A] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
            <p className="font-['Noto_Sans_SC',sans-serif] text-[13px] md:text-[14px] leading-[1.7] tracking-[0.01em] text-[#6B6560] font-medium">
              {t(disclaimerT.alertText)}
            </p>
          </motion.div>

          {/* Main Title */}
          <motion.h2
            className="font-['Noto_Serif_SC',serif] text-[26px] md:text-[36px] font-medium leading-[1.3] tracking-[0.04em] text-[#1A1814] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            {t(disclaimerT.mainTitle)}
          </motion.h2>

          {/* Section 1 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section1Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p>
              {t(disclaimerT.section1Content)}
            </p>
          </motion.div>

          {/* Section 2 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section2Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section2Item1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section2Item2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section2Item3)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section2Item4)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section2Item5)}
              </li>
            </ul>
          </motion.div>

          {/* Section 3 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section3Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section3Item1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section3Item2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section3Item3)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section3Item4)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section3Item5)}
              </li>
            </ul>
          </motion.div>

          {/* Section 4 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section4Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section4Item1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section4Item2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section4Item3)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section4Item4)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section4Item5)}
              </li>
            </ul>
          </motion.div>

          {/* Section 5 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section5Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560] mb-6"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <ul className="list-disc pl-6 space-y-2">
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section5Item1)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section5Item2)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section5Item3)}
              </li>
              <li className="marker:text-[#7A8B6F]">
                {t(disclaimerT.section5Item4)}
              </li>
            </ul>
          </motion.div>

          {/* Section 6 */}
          <motion.h3
            className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#1A1814] mt-12 mb-4"
            variants={fadeUp}
            transition={getTransition(0)}
          >
            {t(disclaimerT.section6Title)}
          </motion.h3>
          <motion.div
            className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#6B6560]"
            variants={fadeUp}
            transition={getTransition(0.05)}
          >
            <p>
              {t(disclaimerT.section6P1)}
            </p>
            <p className="mt-4">
              {t(disclaimerT.section6P2)}
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== Related Links ===== */}
      <section className="bg-white py-10">
        <div className="max-w-[800px] mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2 font-['Noto_Sans_SC',sans-serif] text-[14px] leading-[1.7] tracking-[0.01em] text-[#6B6560]">
            <FileText className="w-4 h-4 text-[#8B7355] mr-1" strokeWidth={1.5} />
            <span>{t(disclaimerT.relatedLinksLabel)}</span>
            <Link
              to="/privacy"
              className="text-[#C4A35A] hover:underline transition-all duration-300"
            >
              {t(disclaimerT.linkPrivacy)}
            </Link>
            <span className="text-[#D4CFC6]">|</span>
            <Link
              to="/contact"
              className="text-[#C4A35A] hover:underline transition-all duration-300"
            >
              {t(disclaimerT.linkContact)}
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Emergency Notice ===== */}
      <section className="bg-[#0F0D0A] py-10">
        <motion.div
          className="max-w-[800px] mx-auto px-6 text-center"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          transition={getTransition(0)}
        >
          <Phone className="w-6 h-6 text-[#C4A35A] mx-auto mb-4" strokeWidth={1.5} />
          <h4 className="font-['Noto_Serif_SC',serif] text-[22px] md:text-[28px] font-medium leading-[1.35] tracking-[0.03em] text-[#F7F3ED] mb-3">
            {t(disclaimerT.emergencyTitle)}
          </h4>
          <p className="font-['Noto_Sans_SC',sans-serif] text-[15px] md:text-[16px] leading-[1.8] tracking-[0.02em] text-[#F7F3ED]/70 mb-2">
            {t(disclaimerT.emergencyP1)}
          </p>
          <p className="font-['Noto_Sans_SC',sans-serif] text-[14px] leading-[1.7] text-[#F7F3ED]/50 mt-4">
            {t(disclaimerT.emergencyP2)}
          </p>
        </motion.div>
      </section>
    </div>
  );
}
