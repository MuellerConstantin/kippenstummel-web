import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { Cigarette } from "lucide-react";
import { MapPin } from "@/components/atoms/MapPin";

const meta: Meta<typeof MapPin> = {
  title: "Atoms/MapPin",
  component: MapPin,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    size: {
      control: "select",
      options: ["md", "lg"],
    },
    tone: {
      control: "select",
      options: ["default", "selected"],
    },
  },
  args: {
    size: "md",
    tone: "default",
  },
};

export default meta;

export const Default: StoryObj<typeof MapPin> = {};

export const Selected: StoryObj<typeof MapPin> = {
  args: {
    size: "lg",
    tone: "selected",
  },
};

export const WithContent: StoryObj<typeof MapPin> = {
  args: {
    children: <Cigarette className="h-3 w-3 text-green-600" />,
  },
};
