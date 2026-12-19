import { useState, useEffect, useMemo, useCallback } from "react";
import useSWR from "swr";
import { AxiosError } from "axios";
import { Cvm } from "@/lib/shared/types/cvm";
import { ApiError } from "@/lib/shared/types/error";
import useApi from "@/hooks/useApi";

interface UseCvmMapSelectionProps {
  /**
   * An optional shared CVM id. This id is used to pre-select a CVM on the map
   * after loading the page.
   */
  sharedCvmId: string | null;
  /**
   * The machines already on the map. A selected one is shown from here right
   * away, until its own, current data has arrived.
   */
  markers?: Cvm[];
}

/**
 * Contains the CVM selection logic.
 *
 * @param props The props passed to the hook.
 * @returns The CVM selection state.
 */
export function useCvmMapSelection({
  sharedCvmId,
  markers,
}: UseCvmMapSelectionProps) {
  const api = useApi();

  const [selectedCvmId, setSelectedCvmId] = useState<string | null>(null);
  const [isSharedSelection, setIsSharedSelection] = useState(false);

  useEffect(() => {
    if (sharedCvmId) {
      setSelectedCvmId(sharedCvmId);
      setIsSharedSelection(true);
    }
  }, [sharedCvmId]);

  const { data, error, isLoading } = useSWR<Cvm, AxiosError<ApiError>>(
    selectedCvmId ? `/cvms/${selectedCvmId}` : null,
    (url) => api.get(url).then((res) => res.data),
    { shouldRetryOnError: false, revalidateOnFocus: false },
  );

  const placeholder = useMemo(
    () => markers?.find((marker) => marker.id === selectedCvmId),
    [markers, selectedCvmId],
  );

  const selectedCvm = useMemo(() => {
    if (!selectedCvmId) return null;
    if (data) return data;

    // A machine that cannot be loaded is gone, its copy on the map is stale.
    return (!error && placeholder) || null;
  }, [selectedCvmId, data, error, placeholder]);

  const selectCvmId = useCallback((id: string | null) => {
    setSelectedCvmId(id);
    setIsSharedSelection(false);
  }, []);

  return {
    selectedCvm,
    error,
    isLoading,
    isSharedSelection,
    selectCvmId,
  };
}
