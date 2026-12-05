"use client";

import { usePaymentOptions } from "@/hooks/paymentOptions";
import { GetCartOutputData } from "@/schema/cart";
import {
  Alert,
  Box,
  Button,
  DataList,
  FormatNumber,
  HStack,
  Separator,
  Stack,
  Table,
  Text,
} from "@chakra-ui/react";
import TotalPriceStat from "./TotalPriceStat";

interface Props {
  cart: GetCartOutputData;
  businessId: string | undefined;
  storeId: string | undefined;
  hasUnsavedChanges: boolean;
  onEditItems(): void;
  onEditInformation(): void;
}

const CartSummary = ({
  cart,
  businessId,
  storeId,
  hasUnsavedChanges,
  onEditItems,
  onEditInformation,
}: Props) => {
  const { subaccountCollection, terminalCollection } = usePaymentOptions(
    businessId,
    storeId,
  );

  const subtotal = cart.cartItems.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );
  const deposit = cart.depositAmount ?? 0;
  const chargedNow = deposit > 0 ? deposit : subtotal;
  const balance = Math.max(subtotal - chargedNow, 0);

  const terminal = cart.terminalConfigId
    ? terminalCollection.items.find((t) => t.id === cart.terminalConfigId)
    : undefined;
  const subaccount = cart.paymentConfigId
    ? subaccountCollection.items.find((s) => s.id === cart.paymentConfigId)
    : undefined;
  const paymentMethod = cart.paymentConfigId
    ? `Web checkout · ${subaccount?.gateway ?? "Selected subaccount"}`
    : cart.terminalConfigId
      ? `POS · ${terminal ? terminalCollection.stringifyItem(terminal) : "Selected terminal"}`
      : "Not selected";

  return (
    <Stack gap={4} w={"full"}>
      {hasUnsavedChanges && (
        <Alert.Root status={"warning"}>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Unsaved cart information</Alert.Title>
            <Alert.Description>
              Save your changes before checking out.
            </Alert.Description>
          </Alert.Content>
          <Button size={"sm"} variant={"outline"} onClick={onEditInformation}>
            Review
          </Button>
        </Alert.Root>
      )}

      <Box>
        <SectionHeader
          title={`Items (${cart.cartItems.length})`}
          onEdit={onEditItems}
        />
        <Table.Root size={"sm"}>
          <Table.Body>
            {cart.cartItems.map((item) => (
              <Table.Row key={item.id}>
                <Table.Cell>{item.variation.product.name}</Table.Cell>
                <Table.Cell>
                  {[item.variation.size?.value, item.variation.color]
                    .filter(Boolean)
                    .join(" · ")}
                </Table.Cell>
                <Table.Cell>× {item.quantity}</Table.Cell>
                <Table.Cell textAlign={"end"}>
                  <FormatNaira value={item.totalPrice} />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      <Separator />

      <Box>
        <SectionHeader title={"Cart information"} onEdit={onEditInformation} />
        <DataList.Root orientation={"horizontal"} size={"sm"}>
          <DataList.Item>
            <DataList.ItemLabel>Payment method</DataList.ItemLabel>
            <DataList.ItemValue>{paymentMethod}</DataList.ItemValue>
          </DataList.Item>
          <DataList.Item>
            <DataList.ItemLabel>Coupon code</DataList.ItemLabel>
            <DataList.ItemValue>{cart.couponCode || "—"}</DataList.ItemValue>
          </DataList.Item>
          <DataList.Item>
            <DataList.ItemLabel>Points redeemed</DataList.ItemLabel>
            <DataList.ItemValue>{cart.points ?? 0}</DataList.ItemValue>
          </DataList.Item>
        </DataList.Root>
      </Box>

      <Separator />

      <DataList.Root orientation={"horizontal"} size={"sm"}>
        <DataList.Item>
          <DataList.ItemLabel>Subtotal</DataList.ItemLabel>
          <DataList.ItemValue>
            <FormatNaira value={subtotal} />
          </DataList.ItemValue>
        </DataList.Item>
        {deposit > 0 && (
          <DataList.Item>
            <DataList.ItemLabel>Balance after deposit</DataList.ItemLabel>
            <DataList.ItemValue>
              <FormatNaira value={balance} />
            </DataList.ItemValue>
          </DataList.Item>
        )}
      </DataList.Root>

      <TotalPriceStat
        p={3}
        w={"full"}
        rounded={"md"}
        borderWidth={"1px"}
        label={deposit > 0 ? "Charged now (deposit)" : "Charged now"}
        infoText={"Does not include VAT, coupon or points discounts"}
        totalPrice={chargedNow}
      />
    </Stack>
  );
};

export default CartSummary;

const FormatNaira = ({ value }: { value: number }) => (
  <FormatNumber value={value} style={"currency"} currency={"NGN"} />
);

interface SectionHeaderProps {
  title: string;
  onEdit(): void;
}

const SectionHeader = ({ title, onEdit }: SectionHeaderProps) => (
  <HStack justify={"space-between"}>
    <Text fontWeight={"semibold"}>{title}</Text>
    <Button size={"xs"} variant={"ghost"} onClick={onEdit}>
      Edit
    </Button>
  </HStack>
);
