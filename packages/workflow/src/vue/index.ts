import { defineComponent, h, ref, watch, type PropType } from "vue";

import type { WorkflowStore } from "../store";
import type { WorkflowGraph } from "../types";
import type { WorkflowCanvas as Canvas, WorkflowCanvasOptions } from "../x6-canvas";

/** Vue owns the host lifetime. The browser-only renderer is loaded after mount. */
export const WorkflowCanvas = defineComponent({
  name: "WorkflowCanvas",
  props: {
    source: { type: Object as PropType<WorkflowGraph | WorkflowStore>, required: true },
    options: Object as PropType<WorkflowCanvasOptions>,
  },
  emits: { ready: (_canvas: Canvas) => true },
  setup(props, { emit }) {
    const host = ref<HTMLElement>();
    watch(
      [host, () => props.source, () => props.options],
      async ([element, source, options], _, onCleanup) => {
        if (!element) return;
        let active = true;
        let canvas: Canvas | undefined;
        onCleanup(() => {
          active = false;
          canvas?.destroy();
        });
        const { createWorkflowCanvas } = await import("../x6-canvas");
        if (!active) return;
        canvas = createWorkflowCanvas(element, source, options);
        emit("ready", canvas);
      },
      { flush: "post" },
    );
    return () => h("div", { ref: host });
  },
});
