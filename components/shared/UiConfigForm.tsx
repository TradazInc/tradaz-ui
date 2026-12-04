import { Fieldset, Stack } from "@chakra-ui/react";
import { FormFieldset } from "./FormFieldset";

const UiConfigForm = () => {
  const onSubmit = async () => {};

  return (
    <FormFieldset>
      <Stack>
        <Fieldset.Legend>UI Configuration</Fieldset.Legend>
        <Fieldset.HelperText>
          Please provide UI configurations below.
        </Fieldset.HelperText>
      </Stack>

      <Fieldset.Content>Form fields</Fieldset.Content>
    </FormFieldset>
  );
};

export default UiConfigForm;
