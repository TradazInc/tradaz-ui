import {
  Button,
  ButtonProps,
  CloseButton,
  Dialog,
  Portal,
} from "@chakra-ui/react";

export const CardDeleteButton = ({
  children,
  onClick,
  ...props
}: ButtonProps) => {
  return (
    <Dialog.Root size={"xs"}>
      <Dialog.Trigger asChild>
        <Button variant={"subtle"} colorPalette={"red"} {...props}>
          {children}
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Please Confirm</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <p>Are you sure you want to delete this item?</p>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.ActionTrigger>
              <Button variant={"subtle"} colorPalette={"red"} onClick={onClick}>
                Delete
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};
