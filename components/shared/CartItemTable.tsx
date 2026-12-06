"use client";

import { toaster } from "@/components/ui/toaster";
import {
  useAddCartItem,
  useCart,
  useDecrementCartItem,
  useIncrementCartItem,
  useRemoveCartItem,
} from "@/hooks/cart";
import { GetCartOutputData } from "@/schema/cart";
import { errorToastOptions } from "@/utilities/errorToastOptions";
import {
  Box,
  Button,
  ColorSwatch,
  For,
  FormatNumber,
  HStack,
  IconButton,
  Spacer,
  Table,
  Text,
} from "@chakra-ui/react";
import { LuMinus, LuPlus, LuShoppingCart } from "react-icons/lu";
import { DeleteIconButton } from "./DeleteIconButton";
import EmptyPage from "./EmptyPage";
import ProductSearch from "./ProductSearch";
import ProductSizeSquare from "./ProductSizeSquare";

interface Props {
  initialCart: Promise<GetCartOutputData>;
  cartId: string;
  businessId: string | undefined;
  storeId: string | undefined;
}

const CartItemTable = ({ initialCart, businessId, storeId, cartId }: Props) => {
  const { data, error, mutate } = useCart(cartId, businessId, storeId, {
    fallbackData: initialCart,
  });
  const addToCart = useAddCartItem(businessId, storeId);
  const removeFromCart = useRemoveCartItem(businessId, storeId);
  const incrementItem = useIncrementCartItem(businessId, storeId);
  const decrementItem = useDecrementCartItem(businessId, storeId);

  const handleDeleteItem = async (id: string) => {
    toaster.promise(removeFromCart.trigger(id), {
      loading: {
        title: "Deleting cart item...",
        description: "Please wait",
      },
      success: {
        title: "Deletion successful",
        description: "Cart item has been deleted",
      },
      error: errorToastOptions,
    });
  };

  const handleAddItem = async (id: string) => {
    toaster.promise(
      addToCart.trigger({ variationId: id, cartId: cartId, quantity: 1 }),
      {
        loading: {
          title: "Adding cart item...",
          description: "Please wait",
        },
        success: {
          title: "Addition successful",
          description: "Cart item has been added",
        },
        error: errorToastOptions,
      },
    );
  };

  return (
    <Box w={"full"} gapY={6}>
      <HStack w={"full"}>
        <ProductSearch
          searchField={"search"}
          businessId={businessId}
          storeId={storeId}
          placeholder={"Search for a product"}
          onSelect={(item) => handleAddItem(item.id)}
        />
        <Spacer />
      </HStack>

      <Table.Root showColumnBorder>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Name</Table.ColumnHeader>
            <Table.ColumnHeader>Size</Table.ColumnHeader>
            <Table.ColumnHeader>Color</Table.ColumnHeader>
            <Table.ColumnHeader>Quantity</Table.ColumnHeader>
            <Table.ColumnHeader>Total Price</Table.ColumnHeader>
            <Table.ColumnHeader>Stock</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <For
            each={data?.cartItems}
            fallback={
              <Table.Row>
                <Table.Cell colSpan={7}>
                  <EmptyPage
                    title="No cart items"
                    description="Search for a product to add it to the cart"
                  >
                    <LuShoppingCart />
                  </EmptyPage>
                </Table.Cell>
              </Table.Row>
            }
          >
            {(cartItem) => (
              <Table.Row key={cartItem.id} w={"full"}>
                <Table.Cell>{cartItem.variation.product.name}</Table.Cell>
                <Table.Cell>
                  <ProductSizeSquare value={cartItem.variation.size?.value} />
                </Table.Cell>
                <Table.Cell>
                  <ColorSwatch value={cartItem.variation.color} />
                </Table.Cell>
                <Table.Cell>
                  <HStack gap={2}>
                    <IconButton
                      size={"xs"}
                      onClick={() => incrementItem.trigger(cartItem.id)}
                      disabled={incrementItem.isMutating}
                    >
                      <LuPlus />
                    </IconButton>
                    {cartItem.quantity}
                    <IconButton
                      size={"xs"}
                      onClick={() => decrementItem.trigger(cartItem.id)}
                      disabled={decrementItem.isMutating}
                    >
                      <LuMinus />
                    </IconButton>
                  </HStack>
                </Table.Cell>
                <Table.Cell>
                  <FormatNumber
                    value={cartItem.totalPrice}
                    style={"currency"}
                    currency={"NGN"}
                  />
                </Table.Cell>
                <Table.Cell>
                  {cartItem.variation.teamVariations.find(
                    (tv) => tv.teamId === storeId,
                  )?.quantity ?? "N/A"}
                </Table.Cell>
                <Table.Cell textAlign="end">
                  <DeleteIconButton
                    size={"sm"}
                    onClick={() => handleDeleteItem(cartItem.id)}
                    disabled={removeFromCart.isMutating}
                  />
                </Table.Cell>
              </Table.Row>
            )}
          </For>
        </Table.Body>
      </Table.Root>
      {error && (
        <>
          <Button
            w={"full"}
            size={"md"}
            variant={"subtle"}
            onClick={() => mutate()}
          >
            Click to retry
          </Button>
          <Text w={"full"}>Cart unavailable. Retry to continue.</Text>
        </>
      )}
    </Box>
  );
};

export default CartItemTable;
