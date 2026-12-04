import { Fieldset } from "@chakra-ui/react";

export const FormFieldset = (props: Fieldset.RootProps) => (
  <Fieldset.Root
    w={"full"}
    size={"lg"}
    mx={"auto"}
    px={{ base: 4, md: 0 }}
    maxW={{ base: "full", md: "2xl", xl: "4xl" }}
    {...props}
  />
);
