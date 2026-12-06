import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditorForm } from './EditorForm';

const meta = {
  component: EditorForm,
  args: {
    document: {
      version: 2,
      siteTitle: '私のポートフォリオ',
      siteDescription: '研究、制作、学びの記録です。',
      blocks: [
        { kind: 'text', heading: '今取り組んでいること', body: '数値実験の再現性を検討しています。' },
        { kind: 'links', heading: '道具箱', links: [{ title: '計算ツール', url: 'https://example.org/tool' }] },
      ],
    },
    canSave: true,
    canPublish: false,
    onChange: () => {},
    onSave: () => {},
    onPublish: () => {},
  },
} satisfies Meta<typeof EditorForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unsaved: Story = {};

export const ReadyToPublish: Story = {
  args: { canSave: false, canPublish: true },
};
