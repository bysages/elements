<script setup lang="ts">
import { Alert } from "@bysages/vue";

type AlertStatus = "info" | "success" | "ink" | "warning" | "danger";

const props = withDefaults(
  defineProps<{
    type?: string;
  }>(),
  { type: "note" },
);

/** GitHub alert flavors land on our fixed pigments; "important" keeps
 * the solemn ink register. */
const STATUS: Record<string, AlertStatus> = {
  note: "info",
  tip: "success",
  important: "ink",
  warning: "warning",
  caution: "danger",
};

const status = computed<AlertStatus>(() => STATUS[props.type.toLowerCase()] ?? "info");
</script>

<template>
  <Alert :status="status" class="bs-docs-callout">
    <Alert.Icon />
    <Alert.Body>
      <Alert.Title>{{ type.charAt(0).toUpperCase() + type.slice(1) }}</Alert.Title>
      <Alert.Description><slot /></Alert.Description>
    </Alert.Body>
  </Alert>
</template>
