import codicon from "@iconify-json/codicon/icons.json";
import devicon from "@iconify-json/devicon/icons.json";
import deviconPlain from "@iconify-json/devicon-plain/icons.json";

import { IconifyJSON } from "@iconify/svelte";

export const groupIconCollections: IconifyJSON[] = [
    codicon,
    devicon,
    deviconPlain,
];
export const defaultGroupIcon = "codicon:extensions";
