import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileOverview } from './ProfileOverview';

const meta = {
  component: ProfileOverview,
  args: {
    profile: {
      name: 'Profile name',
      introduction: 'A short profile introduction.',
      headings: {
        experience: 'Example experience section',
        skills: 'Example skills section',
        projects: 'Example projects section',
        interests: 'Example interests section',
      },
      experience: [{ title: 'Example experience', description: 'A short description of the experience.' }],
      skills: ['Example skill'],
      projects: [{ title: 'Example project', description: 'A short description of the project.' }],
      interests: ['Example interest'],
    },
  },
} satisfies Meta<typeof ProfileOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullProfile: Story = {
  play: async ({ canvas }) => {
    for (const heading of Object.values(meta.args.profile.headings)) {
      await canvas.findByRole('heading', { level: 2, name: heading });
    }
  },
};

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
