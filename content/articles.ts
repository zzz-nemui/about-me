import BayesTheorem from './bayes-theorem.mdx';

export const articleCategories = [
  { slug: 'mathematical-foundations', title: '数理の基礎' },
] as const;

export const articles = [
  {
    category: 'mathematical-foundations',
    slug: 'bayes-theorem',
    title: '条件付き確率とBayesの定理',
    description: '条件付き確率の定義から、Bayesの定理が成り立つ理由をたどります。',
    content: BayesTheorem,
  },
];
