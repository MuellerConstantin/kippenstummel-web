import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { BugIcon, SearchXIcon, WifiOff } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { StatusTemplate } from "@/components/templates/StatusTemplate";

const meta: Meta<typeof StatusTemplate> = {
  title: "Templates/StatusTemplate",
  component: StatusTemplate,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    icon: {
      control: false,
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen flex-col">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const NotFound: StoryObj<typeof StatusTemplate> = {
  args: {
    icon: SearchXIcon,
    title: "Page not found",
    description: "The page you are looking for does not exist or was moved.",
    children: <Button>Back to the map</Button>,
  },
};

export const Failed: StoryObj<typeof StatusTemplate> = {
  args: {
    icon: BugIcon,
    title: "Something went wrong",
    description: "An unexpected error occurred. Please try again.",
    children: <Button>Try again</Button>,
  },
};

export const Offline: StoryObj<typeof StatusTemplate> = {
  args: {
    icon: WifiOff,
    title: "You are offline",
    description:
      "Check your connection. The map is available again as soon as you are back online.",
  },
};
