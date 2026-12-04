import {
  MoniepointPosCredentialsData,
  OpayPosCredentialsData,
} from "@/schema/posCredentials";
import { Lens } from "@hookform/lenses";
import { LensField } from "./LensField";

type CredentialFieldsProps<T> = {
  lens: Lens<T>;
  saved: Record<string, string>; // masked saved credentials
};

export function MoniepointCredentialFields({
  lens,
  saved,
}: CredentialFieldsProps<MoniepointPosCredentialsData>) {
  return (
    <LensField
      lens={lens.focus("apiKey")}
      label="API key"
      helperText="Moniepoint API key. Kept secret."
      placeholder={saved.apiKey ?? "e.g., sk_live_xxxxxxxx"}
      required
      secret
    />
  );
}

export function OpayCredentialFields({
  lens,
  saved,
}: CredentialFieldsProps<OpayPosCredentialsData>) {
  return (
    <>
      <LensField
        lens={lens.focus("apiKey")}
        label="Client auth key"
        helperText="Opay client auth key. Kept secret."
        placeholder={saved.apiKey ?? "e.g., OPAYPUB17xxxxxxxx"}
        required
        secret
      />
      <LensField
        lens={lens.focus("headMerchantId")}
        label="Head merchant ID"
        helperText="Opay head office merchant"
        placeholder={saved.headMerchantId ?? "e.g., 256612345678901"}
        required
      />
      <LensField
        lens={lens.focus("merchantId").defined()}
        label="Branch merchant ID"
        helperText="Defaults to the head merchant ID"
        placeholder={saved.merchantId ?? "e.g., 256612345678902"}
      />
      <LensField
        lens={lens.focus("subSceneEnum")}
        label="Sub scene"
        helperText="Opay sub scene assigned to your account"
        placeholder={saved.subSceneEnum ?? "e.g., FASHION_ACCESSORIES"}
        required
      />
      <LensField
        lens={lens.focus("merchantPrivateKey")}
        label="Merchant private key"
        helperText="Signs requests sent to Opay. Kept secret."
        placeholder="e.g., MIIEvQIBADANBgkqhkiG9w0BAQEFAASC..."
        required
        secret
      />
      <LensField
        lens={lens.focus("gatewayPublicKey")}
        label="Gateway public key"
        helperText="Verifies responses from Opay"
        placeholder="e.g., MIIBIjANBgkqhkiG9w0BAQEFAAOC..."
        required
      />
    </>
  );
}
