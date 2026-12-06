import BayesTheorem from './bayes-theorem.mdx';
import NumericalStability from './numerical-stability.mdx';

export const articleCategories = [
  { slug: 'mathematical-foundations', title: '数理の基礎' },
  { slug: 'numerical-computing', title: '数値計算' },
] as const;

export const articles = [
  {
    category: 'mathematical-foundations',
    slug: 'bayes-theorem',
    title: '条件付き確率とBayesの定理',
    description: '条件付き確率の定義から、Bayesの定理が成り立つ理由をたどります。',
    content: BayesTheorem,
  },
  {
    category: 'numerical-computing',
    slug: 'numerical-stability',
    title: '桁落ちを避ける式変形',
    description: '近い値の引き算で精度が落ちる理由と、平方根の式を使った対処を紹介します。',
    content: NumericalStability,
  },
];
