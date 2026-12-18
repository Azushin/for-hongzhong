import { tr } from '../hooks/useT'

export const navItems = [
  ['/',tr('ホーム','首页','Home')],
  ['/about',tr('会社概要','关于鸿衷','Company')],
  ['/services',tr('事業案内','服务项目','Services')],
  ['/products',tr('商品紹介','产品目录','Products')],
  ['/contact?type=business',tr('法人のお客様','企业采购','Business')],
  ['/contact',tr('お問い合わせ','联系我们','Contact')],
] as const
