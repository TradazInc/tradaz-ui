import { Button, ButtonProps } from "@chakra-ui/react";

export const CardViewButton = ({ children, ...props }: ButtonProps) => {
  return (
    <Button variant={"outline"} {...props}>
      {children}
    </Button>
  );
};
