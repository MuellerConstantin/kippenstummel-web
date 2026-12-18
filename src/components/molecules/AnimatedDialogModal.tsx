import React from "react";
import { AnimatePresence } from "motion/react";
import { Modal, ModalProps } from "../atoms/Modal";

export function AnimatedDialogModal(props: ModalProps) {
  return (
    <AnimatePresence>
      {props.isOpen && (
        <Modal
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          {...props}
        >
          {props.children}
        </Modal>
      )}
    </AnimatePresence>
  );
}
