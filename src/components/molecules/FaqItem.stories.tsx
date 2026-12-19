import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { FaqItem } from "@/components/molecules/FaqItem";

const meta: Meta<typeof FaqItem> = {
  title: "Molecules/FaqItem",
  component: FaqItem,
  parameters: {
    layout: "centered",
  },
  args: {
    id: "faq-1",
    question: "Do I need an account to use the map?",
    answer:
      "No. Browsing the map is open to everyone. To register or rate machines you get an anonymous identity, without email or phone number.",
  },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof FaqItem> = {};
