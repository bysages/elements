<script setup lang="ts">
import { Button } from "@bysages/vue";
import type { WorkflowCanvas, WorkflowGraph } from "@bysages/workflow";
import type { WorkflowCanvasOptions } from "@bysages/workflow";
import { WorkflowCanvas as Canvas } from "@bysages/workflow/vue";
import { computed, ref } from "vue";

// Three nodes on paper. Ports carry the direction the protocol validates
// against: connections run out → in, ins take the top (or left), outs
// the bottom (or right).
const fixture = (): WorkflowGraph => ({
  nodes: [
    {
      id: "start",
      type: "start",
      position: { x: 60, y: 40 },
      ports: [{ id: "out-1", dir: "out" }],
      data: { label: "Start" },
    },
    {
      id: "prompt",
      type: "prompt",
      position: { x: 60, y: 210 },
      ports: [
        { id: "in-1", dir: "in" },
        { id: "out-1", dir: "out" },
      ],
      data: { label: "Draft the reply" },
    },
    {
      id: "tool",
      type: "tool",
      position: { x: 60, y: 400 },
      ports: [{ id: "in-1", dir: "in" }],
      data: { label: "search_web" },
    },
  ],
  edges: [
    {
      id: "e1",
      source: { node: "start", port: "out-1" },
      target: { node: "prompt", port: "in-1" },
    },
    {
      id: "e2",
      source: { node: "prompt", port: "out-1" },
      target: { node: "tool", port: "in-1" },
    },
  ],
});

const source = fixture();
const mapHost = ref<HTMLElement | null>(null);
const zoom = ref(100);
let canvas: WorkflowCanvas | null = null;
const options = computed<WorkflowCanvasOptions>(() => ({
  renderNode: (card, node) => {
    const label = document.createElement("span");
    label.textContent = String(node.data.label ?? node.id);
    card.append(label);
  },
  minimap: mapHost.value ? { container: mapHost.value } : undefined,
}));
function ready(instance: WorkflowCanvas) {
  canvas = instance;
  instance.graph.on("scale", () => {
    zoom.value = Math.round(instance.graph.zoom() * 100);
  });
}

const zoomTo = (factor: number) => canvas?.zoomBy(factor);
const fit = () => canvas?.fitView();
</script>

<template>
  <div class="relative w-full h-144">
    <Canvas :source="source" :options="options" class="absolute inset-0" @ready="ready" />
    <div
      class="absolute bottom-3 start-3 flex items-center gap-1 rounded-md border border-border bg-surface-2 p-1 shadow-xs"
    >
      <Button variant="outline" size="sm" square aria-label="Zoom out" @click="zoomTo(1 / 1.2)">
        −
      </Button>
      <span class="min-w-[3em] text-center text-xs text-secondary"> {{ zoom }}% </span>
      <Button variant="outline" size="sm" square aria-label="Zoom in" @click="zoomTo(1.2)"
        >+</Button
      >
      <Button variant="outline" size="sm" square aria-label="Fit view" @click="fit">⤢</Button>
      <Button
        variant="outline"
        size="sm"
        aria-label="Auto layout"
        class="ms-1"
        @click="canvas?.layout()"
      >
        Auto layout
      </Button>
    </div>
    <div ref="mapHost" class="absolute bottom-3 end-3 h-36 w-52"></div>
  </div>
</template>
