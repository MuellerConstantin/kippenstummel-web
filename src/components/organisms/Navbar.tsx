"use client";

import React, { useCallback, useContext, useMemo } from "react";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import {
  Menu as MenuIcon,
  EllipsisVertical,
  Languages,
  IdCard,
  Signature,
  User,
  Info,
  Import,
  Moon,
} from "lucide-react";
import { MenuTrigger, OverlayTriggerStateContext } from "react-aria-components";
import { tv } from "tailwind-variants";
import { Button } from "@/components/atoms/Button";
import { Link } from "@/components/atoms/Link";
import { Switch } from "@/components/atoms/Switch";
import { Menu, MenuItem } from "@/components/molecules/Menu";
import { Popover } from "@/components/atoms/Popover";
import { IdentIcon } from "@/components/atoms/IdentIcon";
import { ListBox, ListBoxItem } from "@/components/atoms/ListBox";
import { useAppSelector, useAppDispatch, useRehydrated } from "@/store";
import usabilitySlice from "@/store/slices/usability";
import { useRouter, usePathname } from "@/i18n/navigation";
import { IdentInfo } from "@/lib/shared/types/ident";
import { AxiosError } from "axios";
import { ApiError } from "next/dist/server/api-utils";
import useSWR from "swr";
import useApi from "@/hooks/useApi";
import { TrustedBadge } from "../atoms/TrustedBadge";

const navbar = tv({
  slots: {
    root: "relative text-slate-600 dark:text-slate-300",
    inner: "relative flex items-center justify-between gap-6",
    logo: "h-6 -rotate-16",
    wordmark:
      "hidden self-center font-semibold whitespace-nowrap text-slate-800 md:block dark:text-white",
    link: "rounded-lg px-3 py-2 text-[15px] font-medium !text-slate-600 !no-underline transition-colors hover:!text-slate-900 aria-[current=page]:!text-slate-900 dark:!text-slate-300 dark:hover:!text-white dark:aria-[current=page]:!text-white",
    iconButton: "h-10 w-10 rounded-lg",
    divider: "mx-2 hidden h-6 w-px bg-slate-200 md:block dark:bg-slate-700",
  },
  variants: {
    variant: {
      bar: {
        root: "border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900",
        inner: "mx-auto max-w-[80rem] px-4 py-2",
        logo: "sm:h-7",
        wordmark: "text-lg",
        link: "hover:bg-slate-100 aria-[current=page]:bg-slate-100 dark:hover:bg-slate-800 dark:aria-[current=page]:bg-slate-800",
      },
      floating: {
        root: "bg-white dark:bg-slate-900",
        inner: "py-1.5 pr-1.5 pl-1.5 md:pl-4",
        logo: "sm:h-7",
        wordmark: "text-lg",
        link: "hover:bg-slate-100 aria-[current=page]:bg-slate-100 dark:hover:bg-slate-800 dark:aria-[current=page]:bg-slate-800",
      },
    },
  },
  defaultVariants: {
    variant: "bar",
  },
});

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface NavbarProps {
  variant?: "bar" | "floating";
}

export function Navbar({ variant }: NavbarProps) {
  const t = useTranslations("Navbar");
  const styles = navbar({ variant });
  const pathname = usePathname();

  const navigation = useMemo(() => {
    return [
      { name: t("home"), href: "/home" },
      { name: t("map"), href: "/map" },
      { name: t("leaderboard"), href: "/leaderboard" },
    ];
  }, [t]);

  return (
    <nav className={styles.root()}>
      <div className={styles.inner()}>
        <div className="md:hidden">
          <MenuTrigger>
            <Button
              variant="icon"
              aria-label={t("buttons.menu")}
              className={styles.iconButton()}
            >
              <MenuIcon className="h-5 w-5" />
            </Button>
            <Menu>
              {navigation.map((item) => (
                <MenuItem
                  key={item.name}
                  id={`nav-${item.name}`}
                  href={item.href}
                >
                  {item.name}
                </MenuItem>
              ))}
            </Menu>
          </MenuTrigger>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 md:static md:top-auto md:left-auto md:translate-x-0 md:translate-y-0">
          <Link href="/home" className="!no-underline">
            <div className="relative flex w-fit items-center justify-center md:space-x-4">
              <Image
                src="/images/logo.svg"
                width={42}
                height={32}
                className={styles.logo()}
                alt="Kippenstummel"
              />
              <span className={styles.wordmark()}>Kippenstummel</span>
            </div>
          </Link>
        </div>
        <div className="flex items-center justify-center">
          <div className="hidden gap-1 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={
                  isCurrentPath(pathname, item.href) ? "page" : undefined
                }
                className={styles.link()}
              >
                {item.name}
              </Link>
            ))}
          </div>
          <div className={styles.divider()} />
          <div className="flex">
            <MenuTrigger>
              <Button
                variant="icon"
                aria-label={t("buttons.language")}
                className={styles.iconButton()}
              >
                <Languages className="h-5 w-5" />
              </Button>
              <NavbarLanguagesMenu />
            </MenuTrigger>
            <NavbarOptionsMenu buttonClassName={styles.iconButton()} />
          </div>
        </div>
      </div>
    </nav>
  );
}

const optionsPopover =
  "entering:animate-in entering:fade-in entering:placement-bottom:slide-in-from-top-1 entering:placement-top:slide-in-from-bottom-1 exiting:animate-out exiting:fade-out exiting:placement-bottom:slide-out-to-top-1 exiting:placement-top:slide-out-to-bottom-1 fill-mode-forwards origin-top-right w-[18rem] overflow-hidden rounded-2xl bg-white shadow-[0_1rem_2.5rem_-0.5rem_rgb(0_0_0/0.3),0_0.125rem_0.5rem_rgb(0_0_0/0.08)] ring-1 ring-black/10 outline-hidden dark:bg-slate-900 dark:shadow-[0_1rem_2.5rem_-0.5rem_rgb(0_0_0/0.7)] dark:ring-white/15";

interface OptionsEntryProps {
  icon: React.ElementType;
  label: string;
}

function OptionsEntry({ icon: Icon, label }: OptionsEntryProps) {
  return (
    <div className="flex w-full items-center gap-3">
      <Icon className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
      <span>{label}</span>
    </div>
  );
}

function DarkModeSwitch() {
  const t = useTranslations("Navbar");
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((state) => state.usability.darkMode);

  return (
    <Switch
      isSelected={darkMode}
      onChange={(newDarkMode) =>
        dispatch(usabilitySlice.actions.setDarkMode(newDarkMode))
      }
      className="w-full flex-row-reverse justify-between gap-3 px-2.5 py-1.5"
    >
      <span className="flex items-center gap-3">
        <Moon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        {t("darkMode")}
      </span>
    </Switch>
  );
}

/**
 * The options popover only routes to dialogs and would otherwise stay open
 * behind them, so every entry closes it before navigating.
 */
function useNavigateAndClose() {
  const router = useRouter();
  const overlayState = useContext(OverlayTriggerStateContext);

  return useCallback(
    (href: string) => {
      overlayState?.close();
      router.push(href);
    },
    [overlayState, router],
  );
}

export function NavbarUnauthenticatedOptionsMenu() {
  const t = useTranslations("Navbar");
  const navigate = useNavigateAndClose();

  return (
    <Popover placement="bottom end" offset={14} className={optionsPopover}>
      <div className="flex flex-col gap-1 p-2">
        <div className="flex flex-col gap-3 px-2.5 pt-2 pb-3">
          <p className="my-0 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t("noIdentity")}
          </p>
          <div className="flex flex-col gap-2">
            <Button
              onPress={() => navigate("/dialog/identity/new")}
              className="flex h-10 items-center justify-center gap-2 rounded-xl"
            >
              <Signature className="h-4 w-4" />
              {t("options.new-identity")}
            </Button>
            <Button
              variant="secondary"
              onPress={() => navigate("/dialog/identity/import")}
              className="flex h-10 items-center justify-center gap-2 rounded-xl"
            >
              <Import className="h-4 w-4" />
              {t("options.import-identity")}
            </Button>
          </div>
        </div>
        <div className="mx-2.5 mb-1 h-px bg-slate-100 dark:bg-slate-800" />
        <DarkModeSwitch />
        <ListBox aria-label={t("options.about")} className="border-0 p-0">
          <ListBoxItem
            textValue={t("options.about")}
            onAction={() => navigate("/dialog/about")}
          >
            <OptionsEntry icon={Info} label={t("options.about")} />
          </ListBoxItem>
        </ListBox>
      </div>
    </Popover>
  );
}

function NavbarAuthenticatedOptionsMenu() {
  const t = useTranslations("Navbar");
  const api = useApi();
  const navigate = useNavigateAndClose();

  const identity = useAppSelector((state) => state.ident.identity);

  const { data, error, isLoading } = useSWR<
    IdentInfo,
    AxiosError<ApiError>,
    string
  >("/ident/me", (url) => api.get(url).then((res) => res.data), {
    refreshInterval: 300000, // 5 minutes
  });

  const [username, suffix] = data?.displayName?.split("#") ?? [];

  return (
    <Popover placement="bottom end" offset={14} className={optionsPopover}>
      <div className="relative h-16 bg-[#5bc15c] dark:bg-[#267528]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.25),transparent_60%)]"
        />
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs text-slate-600 shadow-sm dark:bg-slate-900/90 dark:text-slate-300">
          {isLoading ? (
            <span className="h-3.5 w-8 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          ) : error ? (
            <span className="h-3.5 w-8 rounded bg-red-200 dark:bg-red-900" />
          ) : (
            data && (
              <span className="font-semibold text-green-700 tabular-nums dark:text-green-500">
                {data.karma >= 0 ? `+${data.karma}` : data.karma}
              </span>
            )
          )}
          {t("myKarma")}
        </div>
        <div className="absolute -bottom-6 left-4 h-14 w-14 overflow-hidden rounded-full bg-slate-100 ring-4 ring-white dark:bg-slate-800 dark:ring-slate-900">
          <IdentIcon value={identity || ""} />
        </div>
      </div>
      <div className="flex flex-col gap-1 p-2 pt-8">
        <div className="flex items-center gap-1 overflow-hidden px-2.5 pb-2">
          {username ? (
            <span className="flex items-baseline overflow-hidden">
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                {username}
              </span>
              <span className="text-sm text-slate-400">#{suffix}</span>
            </span>
          ) : (
            <span className="flex items-baseline gap-1.5 overflow-hidden">
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                Anonymous
              </span>
              <Link
                onPress={() => navigate("/dialog/identity")}
                className="text-xs"
              >
                {t("noDisplayName")}
              </Link>
            </span>
          )}
          {data?.trusted && <TrustedBadge size={16} />}
        </div>
        <div className="mx-2.5 mb-1 h-px bg-slate-100 dark:bg-slate-800" />
        <DarkModeSwitch />
        <ListBox aria-label={t("options.identity")} className="border-0 p-0">
          <ListBoxItem
            textValue={t("options.identity")}
            onAction={() => navigate("/dialog/identity")}
          >
            <OptionsEntry icon={IdCard} label={t("options.identity")} />
          </ListBoxItem>
          <ListBoxItem
            textValue={t("options.about")}
            onAction={() => navigate("/dialog/about")}
          >
            <OptionsEntry icon={Info} label={t("options.about")} />
          </ListBoxItem>
        </ListBox>
      </div>
    </Popover>
  );
}

export function NavbarOptionsMenu({
  buttonClassName,
}: {
  buttonClassName?: string;
}) {
  // Content pages render on the server, which knows no stored identity, so
  // the menu stays the anonymous one until the persisted state is back.
  const rehydrated = useRehydrated();
  const hasIdentity = useAppSelector((state) => state.ident.identity) !== null;
  const isAuthenticated = rehydrated && hasIdentity;
  const t = useTranslations("Navbar");

  return (
    <MenuTrigger>
      <Button
        variant="icon"
        aria-label={
          isAuthenticated ? t("options.identity") : t("buttons.options")
        }
        className={buttonClassName}
      >
        {isAuthenticated ? (
          <User className="h-5 w-5" />
        ) : (
          <EllipsisVertical className="h-5 w-5" />
        )}
      </Button>
      {isAuthenticated ? (
        <NavbarAuthenticatedOptionsMenu />
      ) : (
        <NavbarUnauthenticatedOptionsMenu />
      )}
    </MenuTrigger>
  );
}

export function NavbarLanguagesMenu() {
  const t = useTranslations("Navbar");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const onLocaleChange = useCallback(
    (newLocale: string) => {
      router.replace(pathname, { locale: newLocale });
    },
    [pathname, router],
  );

  return (
    <Menu
      selectionMode="single"
      selectedKeys={[`locale-${locale}`]}
      onSelectionChange={(key) =>
        onLocaleChange([...(key as Set<string>)][0].split("-")[1])
      }
    >
      <MenuItem id={`locale-en`}>{t("languages.en")}</MenuItem>
      <MenuItem id={`locale-de`}>{t("languages.de")}</MenuItem>
    </Menu>
  );
}
