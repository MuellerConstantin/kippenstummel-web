import React, { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { useAppDispatch } from "@/store";
import identSlice from "@/store/slices/ident";

interface SignOutSectionProps {
  close: () => void;
}

export function SignOutSection({ close }: SignOutSectionProps) {
  const dispatch = useAppDispatch();
  const t = useTranslations("IdentityDialog.signOut");

  const [signOutConfirmed, setSignOutConfirmed] = useState(false);

  const onSignOut = useCallback(() => {
    dispatch(identSlice.actions.clearIdentity());
    close();
  }, [dispatch, close]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl border border-red-200 bg-red-50/60 p-4 dark:border-red-900 dark:bg-red-950/40">
        <p className="my-0 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {t("description")}
        </p>
        <div className="flex flex-col gap-4">
          <Checkbox
            isSelected={signOutConfirmed}
            onChange={(isSelected) => setSignOutConfirmed(isSelected)}
            className="!text-sm"
          >
            {t("confirm")}
          </Checkbox>
          <Button
            isDisabled={!signOutConfirmed}
            className="h-11 w-fit rounded-xl"
            variant="secondary"
            onPress={onSignOut}
          >
            {t("submit")}
          </Button>
        </div>
      </div>
    </div>
  );
}
