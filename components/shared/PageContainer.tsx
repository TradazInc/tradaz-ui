import { VStack, StackProps } from "@chakra-ui/react";

interface Props {
  children: React.ReactNode;
}

export const PageContainer = ({ children, ...props }: Props & StackProps) => (
  <VStack p={4} gapY={4} {...props}>
    {children}
  </VStack>
);
