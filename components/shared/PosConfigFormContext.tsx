import { GetPosConfigOutputData } from "@/schema/posConfig";
import { createContext, ReactNode, useContext, useState } from "react";

// Context
type PosConfigFormContextType = {
  isPending: boolean;
  setIsPending: (value: boolean) => void;
  posConfig?: GetPosConfigOutputData;
};
const PosConfigFormContext = createContext<PosConfigFormContextType | null>(
  null,
);

// Provider
export function PosConfigFormProvider({
  posConfig,
  children,
}: {
  posConfig?: GetPosConfigOutputData;
  children: ReactNode;
}) {
  const [isPending, setIsPending] = useState(false);

  return (
    <PosConfigFormContext.Provider
      value={{ isPending, setIsPending, posConfig }}
    >
      {children}
    </PosConfigFormContext.Provider>
  );
}

// Hook
export function usePosConfigForm() {
  const context = useContext(PosConfigFormContext);
  if (!context)
    throw new Error(
      "usePosConfigForm must be used inside PosConfigFormProvider",
    );

  return context;
}
