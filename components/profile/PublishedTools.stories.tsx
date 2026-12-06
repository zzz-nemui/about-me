import type { Meta, StoryObj } from '@storybook/react-vite';
import { PublishedToolLinks } from './PublishedTools';

const meta = { component: PublishedToolLinks, args: { heading: 'Example tools' } } satisfies Meta<typeof PublishedToolLinks>;
export default meta;

type Story = StoryObj<typeof meta>;

export const WithLinks: Story = {
  args: { tools: [{ title: 'Numerical calculator', url: 'https://example.org/calculator' }] },
};

export const NoLinks: Story = {
  args: { tools: [] },
};
