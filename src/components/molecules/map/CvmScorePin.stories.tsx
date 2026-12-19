import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { CvmScorePin } from "@/components/molecules/map/CvmScorePin";

const meta: Meta<typeof CvmScorePin> = {
  title: "Molecules/Map/CvmScorePin",
  component: CvmScorePin,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    score: {
      control: { type: "range", min: -10, max: 10, step: 1 },
    },
  },
  args: {
    score: 2,
  },
};

export default meta;

export const TopRated: StoryObj<typeof CvmScorePin> = {
  args: {
    score: 8,
  },
};

export const Neutral: StoryObj<typeof CvmScorePin> = {};

export const Bad: StoryObj<typeof CvmScorePin> = {
  args: {
    score: -4,
  },
};

export const ForDeletion: StoryObj<typeof CvmScorePin> = {
  args: {
    score: -9,
  },
};

export const AllLevels: StoryObj<typeof CvmScorePin> = {
  render: () => (
    <div className="flex gap-4">
      {[8, 2, -4, -9].map((score) => (
        <CvmScorePin key={score} score={score} />
      ))}
    </div>
  ),
};
