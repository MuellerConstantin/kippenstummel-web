import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React, { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Dialog } from "@/components/atoms/Dialog";
import { AnimatedDialogModal } from "@/components/molecules/AnimatedDialogModal";
import { DialogHeader } from "@/components/molecules/DialogHeader";

const meta: Meta<typeof AnimatedDialogModal> = {
  title: "Molecules/AnimatedDialogModal",
  component: AnimatedDialogModal,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["center", "bottom"],
    },
  },
  args: {
    placement: "center",
    isDismissable: true,
  },
  render: function Render(args) {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <>
        <Button onPress={() => setIsOpen(true)}>Open dialog</Button>
        <AnimatedDialogModal {...args} isOpen={isOpen} onOpenChange={setIsOpen}>
          <Dialog aria-label="Example dialog">
            <DialogHeader
              title="Example dialog"
              onClose={() => setIsOpen(false)}
            />
            <p className="text-sm">
              Dialogs and sheets fade and scale in when they open.
            </p>
          </Dialog>
        </AnimatedDialogModal>
      </>
    );
  },
};

export default meta;

export const Default: StoryObj<typeof AnimatedDialogModal> = {};

export const Bottom: StoryObj<typeof AnimatedDialogModal> = {
  args: {
    placement: "bottom",
  },
};
