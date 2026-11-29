<script lang="ts">
import { Combobox as ArkCombobox, createListCollection } from "@ark-ui/svelte/combobox";
import FloatingPortal from "../../internal/FloatingPortal.svelte";

import { useComponentMessages } from "../config-provider/messages";
import ComboboxRoot from "./ComboboxRoot.svelte";
import InternalIcon from "../../internal/InternalIcon.svelte";
import type { ComboboxFacadeProps, ComboboxValue } from "./props";

export type ComboboxOption = { label: string; value: string };

let {
  options,
  renderItem,
  multiple = false,
  label,
  placeholder,
  disabled = false,
  invalid = false,
  required = false,
  clearable = true,
  children,
  portal = false,
  value = $bindable(),
  defaultValue,
  onValueChange,
  ...rest
}: ComboboxFacadeProps = $props();

const messages = useComponentMessages();
const collection = $derived(createListCollection({ items: options }));

function toArkValue(value: ComboboxValue | undefined) {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value : value === "" ? [] : [value];
}

function fromComboboxValue(value: string[]) {
  return multiple ? value : (value.at(0) ?? "");
}

function handleValueChange(details: { value: string[] }) {
  const next = fromComboboxValue(details.value);
  value = next;
  onValueChange?.(next);
}
</script>

<ComboboxRoot
  {collection}
  {multiple}
  {disabled}
  {invalid}
  {required}
  {placeholder}
  lazyMount
  unmountOnExit
  {...(value === undefined
    ? { defaultValue: toArkValue(defaultValue) }
    : { value: toArkValue(value) })}
  onValueChange={handleValueChange}
  {...rest}
>
  {#if label}<ArkCombobox.Label>{label}</ArkCombobox.Label>{/if}
  <ArkCombobox.Control>
    <ArkCombobox.Input placeholder={placeholder} aria-label={label ? undefined : placeholder} />
    {#if clearable}<ArkCombobox.ClearTrigger><InternalIcon name="x" /></ArkCombobox.ClearTrigger>{/if}
    <ArkCombobox.Trigger><InternalIcon name="chevron-down" /></ArkCombobox.Trigger>
  </ArkCombobox.Control>
  <FloatingPortal {portal}>
    <ArkCombobox.Positioner>
      <ArkCombobox.Content>
        <ArkCombobox.Empty>{messages().select.noResults}</ArkCombobox.Empty>
        <ArkCombobox.List>
          {#each options as option (option.value)}
            <ArkCombobox.Item item={option}>
              <ArkCombobox.ItemText>{#if renderItem}{@render renderItem(option)}{:else}{option.label}{/if}</ArkCombobox.ItemText>
              <ArkCombobox.ItemIndicator><InternalIcon name="check" /></ArkCombobox.ItemIndicator>
            </ArkCombobox.Item>
          {/each}
        </ArkCombobox.List>
      </ArkCombobox.Content>
    </ArkCombobox.Positioner>
  </FloatingPortal>
  {@render children?.()}
</ComboboxRoot>