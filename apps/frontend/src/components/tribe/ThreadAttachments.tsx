import React from "react";
import { FileText } from "lucide-react";

export interface ThreadAttachment {
  url: string;
  name: string;
  type: "audio" | "document";
}

/** Sound files play in place; documents open in a new tab. */
export function ThreadAttachments({ attachments }: { attachments: ThreadAttachment[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {attachments.map((file) => (
        <li key={file.url} className="bg-light_grey rounded-xl p-3">
          {file.type === "audio" ? (
            <figure className="flex flex-col gap-2">
              <figcaption className="text-body-s truncate font-semibold">{file.name}</figcaption>
              <audio controls preload="none" src={file.url} className="w-full" />
            </figure>
          ) : (
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-body-s flex items-center gap-2 font-semibold"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span className="truncate">{file.name}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
