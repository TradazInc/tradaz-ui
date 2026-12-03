import { GetProductOutputData } from "@/schema/product";
import { createContext, ReactNode, useContext, useState } from "react";

// Context
type ProductFormContextType = {
  isPending: boolean;
  setIsPending: (value: boolean) => void;
  product?: GetProductOutputData;
};
const ProductFormContext = createContext<ProductFormContextType | null>(null);

// Provider
export function ProductFormProvider({
  product,
  children,
}: {
  product?: GetProductOutputData;
  children: ReactNode;
}) {
  const [isPending, setIsPending] = useState(false);

  return (
    <ProductFormContext.Provider value={{ isPending, setIsPending, product }}>
      {children}
    </ProductFormContext.Provider>
  );
}

// Hook
export function useProductForm() {
  const context = useContext(ProductFormContext);
  if (!context)
    throw new Error("useProductForm must be used inside ProductFormProvider");

  return context;
}
