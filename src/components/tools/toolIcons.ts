import type { ReactElement } from 'react';
import {
  IconCalendar,
  IconChart,
  IconChecklist,
  IconCode,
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
  IconTrend,
  IconTrophy,
} from '../Icons';
import type { ToolId } from '../../lib/toolsCatalog';

export type ToolIconComponent = (props: { size?: number }) => ReactElement;

export const TOOL_ICONS: Record<ToolId, ToolIconComponent> = {
  todos: IconChecklist,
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
  trading: IconTrend,
  whiteboard: IconEdit,
  visuals: IconImage,
  models3d: IconMindmap,
  piano: IconMusic,
};
