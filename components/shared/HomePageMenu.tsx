import { HStack, Menu, Portal, Text, VStack } from "@chakra-ui/react";
import NextLink from "next/link";

export interface HopePageMenuItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
}

interface Props {
  children: React.ReactNode;
  data: HopePageMenuItem[];
}

export const HomePageMenu = ({ children, data }: Props) => {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>{children}</Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            {data.map((item, index) => (
              <Menu.Item key={index} value={item.href} asChild>
                <NextLink href={item.href}>
                  <HStack gap={2}>
                    {item.icon}
                    <VStack justifyContent={"flex-start"} gapY={0.5}>
                      <Text>{item.title}</Text>
                      <Text>{item.description}</Text>
                    </VStack>
                  </HStack>
                </NextLink>
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
};
