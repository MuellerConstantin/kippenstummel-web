import type { Meta, StoryFn } from "@storybook/nextjs-vite";
import React from "react";
import { expect } from "storybook/test";
import { Spinner } from "@/components/atoms/Spinner";

const meta: Meta<typeof Spinner> = {
  title: "Atoms/Spinner",
  component: Spinner,
  parameters: {
    layout: "centered",
  },
};

export default meta;

export const Default: StoryFn<typeof Spinner> = () => <Spinner />;

Default.args = {};

Default.play = async ({ canvas }) => {
  await expect(
    canvas.getByRole("progressbar", { name: "Loading …" }),
  ).toBeInTheDocument();
};

export const Small: StoryFn<typeof Spinner> = () => <Spinner size={12} />;

Small.args = {};

export const Large: StoryFn<typeof Spinner> = () => <Spinner size={36} />;

Large.args = {};

export const CustomLabel: StoryFn<typeof Spinner> = () => (
  <Spinner label="Transferring identity" />
);

CustomLabel.args = {};

CustomLabel.play = async ({ canvas }) => {
  await expect(
    canvas.getByRole("progressbar", { name: "Transferring identity" }),
  ).toBeInTheDocument();
};

export const Decorative: StoryFn<typeof Spinner> = () => (
  <span className="flex items-center gap-2 text-sm">
    <Spinner size={16} decorative />
    Upvote
  </span>
);

Decorative.args = {};

Decorative.play = async ({ canvas }) => {
  await expect(canvas.queryByRole("progressbar")).not.toBeInTheDocument();
};
