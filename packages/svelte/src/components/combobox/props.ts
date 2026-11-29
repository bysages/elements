import type { CollectionItem } from "@ark-ui/svelte/collection";
import type { ComboboxRootProps as ArkComboboxRootProps } from "@ark-ui/svelte/combobox";

export type ComboboxRootProps = ArkComboboxRootProps<CollectionItem> & {
  /** One rung of the control-height ladder for the field row. */
  size?: "sm" | "md" | "lg";
};

export type ComboboxValue = string | string[];

export interface ComboboxFacadeProps extends Omit<
  ComboboxRootProps,
  "value" | "defaultValue" | "onValueChange"
> {
  options: { label: string; value: string }[];
  renderItem?: import("svelte").Snippet<[ComboboxFacadeProps["options"][number]]>;
  /** Bind a scalar model for single select, or an array for multiple. */
  value?: ComboboxValue;
  /** The initial value when `value` is not bound. */
  defaultValue?: ComboboxValue;
  onValueChange?: (value?: ComboboxValue) => void;
}
