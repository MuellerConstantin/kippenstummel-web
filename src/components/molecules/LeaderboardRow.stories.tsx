import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import {
  LeaderboardRow,
  leaderboardListClass,
} from "@/components/molecules/LeaderboardRow";

const meta: Meta<typeof LeaderboardRow> = {
  title: "Molecules/LeaderboardRow",
  component: LeaderboardRow,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    state: {
      control: "select",
      options: ["loading", "error", "ready"],
    },
  },
  args: {
    place: 4,
    state: "ready",
    member: {
      identity: "4f0c1e8a-6b2d-4c9e-9f7a-2d3b5e8c1a07",
      displayName: "Glimmstängel",
      karma: 312,
      trusted: false,
    },
  },
  decorators: [
    (Story) => (
      <ul className={`${leaderboardListClass} w-96`}>
        <Story />
      </ul>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof LeaderboardRow> = {};

export const Podium: StoryObj<typeof LeaderboardRow> = {
  args: {
    place: 1,
    member: {
      identity: "b81d7c3e-0a4f-4e62-8d15-9c7e3f2a6b40",
      displayName: "Automatenjäger",
      karma: 1840,
      trusted: true,
    },
  },
};

export const Anonymous: StoryObj<typeof LeaderboardRow> = {
  args: {
    member: {
      identity: "7a2e9d41-3c6b-4f08-a1d5-e9b4c2f7083d",
      karma: 57,
      trusted: false,
    },
  },
};

export const Loading: StoryObj<typeof LeaderboardRow> = {
  args: {
    state: "loading",
    member: undefined,
  },
};

export const Failed: StoryObj<typeof LeaderboardRow> = {
  args: {
    state: "error",
    member: undefined,
  },
};
