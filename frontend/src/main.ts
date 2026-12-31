/** @file Entry point: the script that Home Assistant loads on every page. */

import { CardRegistry } from "./card-registry.ts";

CardRegistry.register();
