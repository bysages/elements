import { injectComponentStyle } from "@bysages/core/styling";
import { splitProps } from "solid-js";
import type { JSX } from "solid-js";

import { withSelfRoot } from "../../internal/family";
import { iconNode } from "../../internal/icon";
import {
  formatComponentMessage,
  useComponentMessages,
} from "../config-provider/use-component-messages";

function imageIcon() {
  return iconNode("image");
}

function fileIcon() {
  return iconNode("file");
}

function removeIcon() {
  return iconNode("x", { width: "12", height: "12" });
}

const IMAGE_EXTS = ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "ico"];

const isImage = (name: string) => IMAGE_EXTS.includes(name.split(".").pop()?.toLowerCase() ?? "");

const humanSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes;
  let unit = -1;
  do {
    value /= 1024;
    unit += 1;
  } while (value >= 1024 && unit < units.length - 1);
  return `${value.toFixed(1)} ${units[unit]}`;
};

export type AttachmentStatus = "uploading" | "ready" | "error";

export interface AttachmentProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** The file's name — it picks the icon by extension. */
  name: string;
  /** The file's size in bytes, when known — rendered human. */
  size?: number;
  /** The upload's state on the wire. */
  status?: AttachmentStatus;
  removable?: boolean;
  onRemove?: () => void;
}

/** One file riding the prompt: its icon by extension, its name and
 * human size, and a quiet way to take it back off. Uploading reads as
 * a dashed ghost, error as danger ink. */
export const Attachment = withSelfRoot(function Attachment(props: AttachmentProps) {
  injectComponentStyle("ai");
  const [own, rest] = splitProps(props, ["name", "size", "status", "removable", "onRemove"]);
  const messages = useComponentMessages();
  return (
    <span {...rest} data-scope="ai" data-part="attachment" data-status={own.status ?? "ready"}>
      {isImage(own.name) ? imageIcon() : fileIcon()}
      <span>{own.name}</span>
      {own.size !== undefined ? <span>{humanSize(own.size)}</span> : null}
      {own.removable !== false && (
        <button
          type="button"
          data-remove=""
          aria-label={formatComponentMessage(messages().ai.removeAttachment, { name: own.name })}
          onClick={() => own.onRemove?.()}
        >
          {removeIcon()}
        </button>
      )}
    </span>
  );
});

/** The row the files ride in — a wrapping line of chips. */
export const Attachments = withSelfRoot(function Attachments(
  props: JSX.HTMLAttributes<HTMLSpanElement>,
) {
  return <span {...props} data-scope="ai" data-part="attachments" />;
});
export { Attachment as AiAttachment, Attachments as AiAttachments };
