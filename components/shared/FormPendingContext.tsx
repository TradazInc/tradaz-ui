import { createContext, useContext, useState, ReactNode } from "react";

// Context
type FormPendingContextType = {
  isPending: boolean;
  setIsPending: (value: boolean) => void;
};
const FormPendingContext = createContext<FormPendingContextType | null>(null);

// Provider
export function FormPendingProvider({ children }: { children: ReactNode }) {
  const [isPending, setIsPending] = useState(false);

  return (
    <FormPendingContext.Provider value={{ isPending, setIsPending }}>
      {children}
    </FormPendingContext.Provider>
  );
}

// Hook
export function useFormPending() {
  const context = useContext(FormPendingContext);
  if (!context)
    throw new Error("usePending must be used inside PendingProvider");

  return context;
}
