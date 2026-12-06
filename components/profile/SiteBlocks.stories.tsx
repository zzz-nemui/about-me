import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteBlocks } from './SiteBlocks';

const meta = { component: SiteBlocks } satisfies Meta<typeof SiteBlocks>;
export default meta;

type Story = StoryObj<typeof meta>;

export const UserDefinedSections: Story = {
  args: {
    blocks: [
      { kind: 'text', heading: 'Current work', body: 'I am exploring reproducibility in numerical experiments.' },
      { kind: 'links', heading: 'Projects', links: [{ title: 'Calculator', url: 'https://example.org/tool' }] },
    ],
  },
};

export const ToolCards: Story = {
  args: {
    blocks: [
      { kind: 'built-in-tool', heading: 'Example demo', description: 'Compare two calculations.', tool: 'cancellation' },
      { kind: 'external-tool', heading: 'Example resource', description: 'An external reference.', link: { title: 'Open resource', url: 'https://example.org' } },
    ],
  },
};
