import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteBlocks } from './SiteBlocks';

const meta = { component: SiteBlocks } satisfies Meta<typeof SiteBlocks>;
export default meta;

type Story = StoryObj<typeof meta>;

export const UserDefinedSections: Story = {
  args: {
    blocks: [
      { kind: 'text', heading: '今取り組んでいること', body: '数値実験の再現性を検討しています。' },
      { kind: 'links', heading: '作ったもの', links: [{ title: '計算ツール', url: 'https://example.org/tool' }] },
    ],
  },
};
