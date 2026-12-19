import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TrustedBadge } from "@/components/atoms/TrustedBadge";

const meta: Meta<typeof TrustedBadge> = {
  title: "Atoms/TrustedBadge",
  component: TrustedBadge,
  parameters: {
    layout: "centered",
  },
  args: {
    size: 20,
  },
};

export default meta;

export const Default: StoryObj<typeof TrustedBadge> = {};

export const Large: StoryObj<typeof TrustedBadge> = {
  args: {
    size: 48,
  },
};
