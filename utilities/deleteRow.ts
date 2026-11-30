import { toaster } from "@/components/ui/toaster";
import { errorToastOptions } from "@/utilities/errorToastOptions";

export const deleteRow = async (
  id: string | undefined,
  trigger: (id: string) => Promise<unknown>,
  label: string,
) => {
  if (!id) return;

  const promise = toaster.promise(trigger(id), {
    loading: { title: `Deleting ${label}...`, description: "Please wait" },
    success: {
      title: "Deletion successful",
      description: `The ${label} has been deleted`,
    },
    error: errorToastOptions,
  });
  await promise?.unwrap();
};
