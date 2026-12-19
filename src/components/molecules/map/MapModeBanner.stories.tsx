import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MapPinned, MapPinPlus } from "lucide-react";
import { MapModeBanner } from "@/components/molecules/map/MapModeBanner";

const meta: Meta<typeof MapModeBanner> = {
  title: "Molecules/Map/MapModeBanner",
  component: MapModeBanner,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    icon: {
      control: false,
    },
  },
};

export default meta;

export const Register: StoryObj<typeof MapModeBanner> = {
  args: {
    icon: MapPinPlus,
    title: "Register a new machine",
    hint: "Move the map until the pin sits exactly on the machine.",
  },
};

export const Reposition: StoryObj<typeof MapModeBanner> = {
  args: {
    icon: MapPinned,
    title: "Correct the position",
    hint: "Drag the map so the pin marks where the machine really is.",
  },
};
