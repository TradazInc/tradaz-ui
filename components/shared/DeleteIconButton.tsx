import {
  Button,
  CloseButton,
  Dialog,
  IconButton,
  IconButtonProps,
  Portal,
} from "@chakra-ui/react";
import { MdDeleteOutline } from "react-icons/md";

export const DeleteIconButton = ({
  children,
  onClick,
  ...props
}: IconButtonProps) => {
  return (
    <Dialog.Root size={"xs"}>
      <Dialog.Trigger asChild>
        <IconButton
          {...props}
          color={"fg.error"}
          variant={"outline"}
          _hover={{ bg: "bg.error", color: "fg.error" }}
        >
          <MdDeleteOutline />
        </IconButton>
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
