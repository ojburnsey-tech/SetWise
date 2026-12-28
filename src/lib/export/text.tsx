import type { ComponentProps } from "react";
import { Text as PdfText } from "@react-pdf/renderer";

const NEVER = 10000;

export const Text = (props: ComponentProps<typeof PdfText>) => <PdfText hyphenationPenalty={NEVER} {...props} />;
