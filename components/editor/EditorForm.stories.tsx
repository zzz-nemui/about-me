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
