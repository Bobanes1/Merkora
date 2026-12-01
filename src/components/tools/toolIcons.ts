import type { ReactElement } from 'react';
import {
  IconCalendar,
  IconChart,
  IconChecklist,
  IconCode,
  IconDoc,
  IconEdit,
  IconGrid,
  IconHeadphones,
  IconHeart,
  IconImage,
  IconMindmap,
  IconMoon,
  IconMusic,
  IconNote,
  IconPath,
  IconSparkle,
  IconTarget,
  IconTimer,
  IconTrophy,
} from '../Icons';
import type { ToolId } from '../../lib/toolsCatalog';

export type ToolIconComponent = (props: { size?: number }) => ReactElement;

export const TOOL_ICONS: Record<ToolId, ToolIconComponent> = {
  todos: IconChecklist,
  homework: IconDoc,
  plan: IconSparkle,
  exams: IconCalendar,
  grades: IconTrophy,
  pomodoro: IconTimer,
  focus: IconMoon,
  sounds: IconHeadphones,
  notes: IconNote,
  breath: IconHeart,
  code: IconCode,
  logic: IconGrid,
  algo: IconPath,
  network: IconMindmap,
  calc: IconTarget,
  labs: IconChart,
  periodic: IconGrid,
  whiteboard: IconEdit,
  visuals: IconImage,
  models3d: IconMindmap,
  piano: IconMusic,
};
