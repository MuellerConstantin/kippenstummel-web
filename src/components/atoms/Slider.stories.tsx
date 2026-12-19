import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Slider } from "@/components/atoms/Slider";

const meta: Meta<typeof Slider> = {
  title: "Atoms/Slider",
  component: Slider,
  parameters: {
    layout: "centered",
  },
  args: {
    label: "Score",
    minValue: -10,
    maxValue: 10,
    isDisabled: false,
  },
};

export default meta;

export const Default: StoryObj<typeof Slider> = {
  args: {
    defaultValue: 5,
  },
};

export const Range: StoryObj<typeof Slider> = {
  args: {
    defaultValue: [-5, 8],
    thumbLabels: ["Minimum", "Maximum"],
  },
};

export const Disabled: StoryObj<typeof Slider> = {
  args: {
    defaultValue: 5,
    isDisabled: true,
  },
};
