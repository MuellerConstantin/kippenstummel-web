import { useMemo } from "react";
import { Button } from "react-aria-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { tv } from "tailwind-variants";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  size?: "sm" | "md" | "lg";
}

const pagination = tv({
  slots: {
    base: "flex items-center gap-2",
    next: "flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
    prev: "flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
    item: "flex items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors",
    icon: "h-4 w-4",
  },
  variants: {
    size: {
      sm: {
        next: "h-6 w-6",
        prev: "h-6 w-6",
        item: "h-7 min-w-7 px-1 text-xs",
      },
      md: {
        next: "h-9 w-9",
        prev: "h-9 w-9",
        item: "h-9 min-w-9 px-1.5",
      },
      lg: {
        next: "h-10 w-10",
        prev: "h-10 w-10",
        item: "h-10 min-w-10 px-2",
      },
    },
    isDisabled: {
      true: {
        next: "cursor-not-allowed opacity-50",
        prev: "cursor-not-allowed opacity-50",
        item: "cursor-not-allowed opacity-50",
      },
      false: {
        next: "cursor-pointer",
        prev: "cursor-pointer",
        item: "cursor-pointer",
      },
    },
    active: {
      true: {
        item: "border-green-600 bg-green-600 text-white",
      },
      false: {
        item: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
      },
    },
  },
});

export function Pagination({
  totalPages,
  currentPage,
  onPageChange,
  size = "md",
}: PaginationProps) {
  const {
    base: baseClass,
    next: nextClass,
    prev: prevClass,
    item: itemClass,
    icon: iconClass,
  } = pagination({ size });

  const startPage = useMemo(() => Math.max(1, currentPage - 2), [currentPage]);
  const endPage = useMemo(
    () => Math.min(totalPages, currentPage + 2),
    [totalPages, currentPage],
  );

  const pages = useMemo(() => {
    const pages: number[] = [];

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }, [startPage, endPage]);

  return (
    <div className={baseClass()}>
      <Button
        onPress={() => onPageChange(currentPage - 1)}
        isDisabled={currentPage === 1}
        className={prevClass({ isDisabled: currentPage === 1 })}
      >
        <ChevronLeft className={iconClass()} />
      </Button>
      <div className="flex gap-2 md:hidden">
        {pages
          .filter((page) => Math.abs(page - currentPage) <= 1)
          .map((page) => (
            <Button
              key={page}
              onPress={() => onPageChange(page)}
              className={itemClass({ active: page === currentPage })}
            >
              {page}
            </Button>
          ))}
      </div>
      <div className="hidden gap-2 md:flex">
        {pages.map((page) => (
          <Button
            key={page}
            onPress={() => onPageChange(page)}
            className={itemClass({ active: page === currentPage })}
          >
            {page}
          </Button>
        ))}
      </div>
      <Button
        onPress={() => onPageChange(currentPage + 1)}
        isDisabled={currentPage === totalPages}
        className={nextClass({ isDisabled: currentPage === totalPages })}
      >
        <ChevronRight className={iconClass()} />
      </Button>
    </div>
  );
}
