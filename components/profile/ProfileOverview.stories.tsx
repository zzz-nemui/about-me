import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileOverview } from './ProfileOverview';

const meta = {
  component: ProfileOverview,
  args: {
    profile: {
      name: 'サンプル 太郎',
      introduction: '数値計算と確率論を学んでいます。',
      experience: [{ title: '確率論の学習', description: '定義から定理を導き、例題で確かめました。' }],
      skills: ['数値計算'],
      projects: [{ title: '丸め誤差の例題集', description: '短いコードで計算結果を比較します。' }],
      interests: ['数値計算の安定性'],
    },
  },
} satisfies Meta<typeof ProfileOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullProfile: Story = {};

export const IntroductionOnly: Story = {
  args: {
    profile: {
      ...meta.args.profile,
      experience: [],
      skills: [],
      projects: [],
      interests: [],
    },
  },
};
