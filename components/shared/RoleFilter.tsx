"use client";

import { useRoles } from "@/hooks/role";
import { orgRoles } from "@/lib/organizationAc";
import {
  createListCollection,
  Portal,
  Select,
  Spinner,
} from "@chakra-ui/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

interface Props {
  businessId: string | undefined;
  placeholder: string;
  excludeRoles?: string[];
}

const RoleFilter = ({ businessId, placeholder, excludeRoles }: Props) => {
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, isLoading } = useRoles(businessId);
  const role = searchParams.get("role");

  const roles = useMemo(() => {
    const customRoles = (data ?? []).map((r) => r.role);
    const all = Array.from(
      new Set([...Object.keys(orgRoles), ...customRoles]),
    ).filter((role) => !excludeRoles?.includes(role));
    return createListCollection({
      items: all.map((role) => ({ label: role, value: role })),
    });
  }, [data, excludeRoles]);

  const handleRole = (role: string | undefined) => {
    const params = new URLSearchParams(searchParams);
    if (role) params.set("role", role);
    else params.delete("role");
    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Select.Root
      maxW={32}
      size={"xs"}
      collection={roles}
      value={role ? [role] : []}
      onValueChange={(e) => handleRole(e.value[0])}
    >
      <Select.HiddenSelect />
      <Select.Control>
        <Select.Trigger borderRadius={"full"}>
          <Select.ValueText
            placeholder={placeholder}
            textTransform={"capitalize"}
          />
        </Select.Trigger>
        <Select.IndicatorGroup>
          {isLoading && <Spinner size={"xs"} />}
          <Select.ClearTrigger />
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content>
            {roles.items.map((role) => (
              <Select.Item
                item={role}
                key={role.value}
                textTransform={"capitalize"}
              >
                {role.label}
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  );
};

export default RoleFilter;
