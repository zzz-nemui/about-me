import type { Meta, StoryObj } from '@storybook/react-vite';
import { PublishedToolLinks } from './PublishedTools';

const meta = { component: PublishedToolLinks } satisfies Meta<typeof PublishedToolLinks>;
export default meta;

type Story = StoryObj<typeof meta>;

export const WithLinks: Story = {
  args: { tools: [{ title: '数値計算ツール', url: 'https://example.org/calculator' }] },
};

export const NoLinks: Story = {
  args: { tools: [] },
};
