import type { ReactElement } from 'react';
import {
  IconCalendar,
  IconChart,
  IconChecklist,
  IconCode,
  IconGrid,
  IconHeadphones,
  IconHeart,
  IconImage,
  IconMindmap,
  IconMusic,
  IconNote,
  IconSparkle,
  IconTarget,
  IconTimer,
} from '../Icons';
import type { ToolId } from '../../lib/toolsCatalog';

export type ToolIconComponent = (props: { size?: number }) => ReactElement;

export const TOOL_ICONS: Record<ToolId, ToolIconComponent> = {
  todos: IconChecklist,
  plan: IconSparkle,
  exams: IconCalendar,
  pomodoro: IconTimer,
  sounds: IconHeadphones,
  notes: IconNote,
  breath: IconHeart,
  code: IconCode,
  logic: IconGrid,
  calc: IconTarget,
  labs: IconChart,
  periodic: IconGrid,
  visuals: IconImage,
  models3d: IconMindmap,
  piano: IconMusic,
};
