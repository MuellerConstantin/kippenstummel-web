import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React, { useState } from "react";
import { fn } from "storybook/test";
import { Pagination } from "@/components/molecules/Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Molecules/Pagination",
  component: Pagination,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
  },
  args: {
    totalPages: 10,
    currentPage: 4,
    size: "md",
    onPageChange: fn(),
  },
  render: function Render(args) {
    const [page, setPage] = useState(args.currentPage);

    return (
      <Pagination
        {...args}
        currentPage={page}
        onPageChange={(next) => {
          setPage(next);
          args.onPageChange(next);
        }}
      />
    );
  },
};

export default meta;

export const Default: StoryObj<typeof Pagination> = {};

export const FirstPage: StoryObj<typeof Pagination> = {
  args: {
    currentPage: 1,
  },
};

export const Small: StoryObj<typeof Pagination> = {
  args: {
    size: "sm",
  },
};
