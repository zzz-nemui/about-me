import type { Meta, StoryObj } from '@storybook/react-vite';
import { EditorForm } from './EditorForm';

const meta = {
  component: EditorForm,
  args: {
    document: {
      version: 2,
      siteTitle: 'My portfolio',
      siteDescription: 'Notes on research, projects, and learning.',
      blocks: [
        { kind: 'text', heading: 'Current work', body: 'I am exploring reproducibility in numerical experiments.' },
        { kind: 'links', heading: 'Toolbox', links: [{ title: 'Calculator', url: 'https://example.org/tool' }] },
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

export const ManagedContent: Story = {
  args: {
    document: {
      ...meta.args.document,
      version: 3,
      pages: [{
        id: 'page-1',
        title: 'Example page',
        slug: 'example-page',
        description: 'A short page description.',
        blocks: [{ kind: 'text', heading: 'Overview', body: 'Example body.' }],
      }],
      articles: [],
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: '編集対象' }), 'page-1');
    await canvas.findByRole('heading', { name: 'Example page' });
  },
};

export const ToolCards: Story = {
  args: {
    document: {
      ...meta.args.document,
      blocks: [
        { kind: 'built-in-tool', heading: 'Example demo', description: 'Compare two calculations.', tool: 'cancellation' },
        { kind: 'external-tool', heading: 'Example resource', description: 'An external reference.', link: { title: 'Open resource', url: 'https://example.org' } },
      ],
    },
  },
};
