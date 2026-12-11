import { HStack, Icon, Menu, Portal, Text, VStack } from "@chakra-ui/react";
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
          <Menu.Content maxW="sm" p={2}>
            {data.map((item, index) => (
              <Menu.Item key={index} value={item.title} asChild h="auto" py={2}>
                <NextLink href={item.href}>
                  <HStack gap={3} alignItems="stretch" w="full">
                    <Icon rounded={"full"} bg={"bg.muted"} size={"md"} alignSelf={'center'}>
                      {item.icon}
                    </Icon>
                    <VStack alignItems="flex-start" textAlign="start" gap={0.5}>
                      <Text fontWeight="medium">{item.title}</Text>
                      <Text textStyle="xs" color="fg.muted">
                        {item.description}
                      </Text>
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
