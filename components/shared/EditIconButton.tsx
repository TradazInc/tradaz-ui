import { IconButton, IconButtonProps } from "@chakra-ui/react";
import NextLink from "next/link";
import { AiOutlineEdit } from "react-icons/ai";

interface Props extends IconButtonProps {
  href?: string;
}

const EditIconButton = ({ children, href, ...props }: Props) => {
  if (href)
    return (
      <IconButton variant={"outline"} {...props} asChild>
        <NextLink href={href}>
          <AiOutlineEdit />
        </NextLink>
      </IconButton>
    );

  return (
    <IconButton variant={"outline"} {...props}>
      <AiOutlineEdit />
    </IconButton>
  );
};

export default EditIconButton;
