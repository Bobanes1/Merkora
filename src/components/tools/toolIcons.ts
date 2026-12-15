import type { ReactElement } from 'react';
import {
  IconCalendar,
  IconChat,
  IconChecklist,
  IconCode,
  IconEdit,
  IconHeadphones,
  IconMindmap,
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
  exams: IconCalendar,
  grades: IconTrophy,
  pomodoro: IconTimer,
  sounds: IconHeadphones,
  notes: IconNote,
  calc: IconTarget,
  code: IconCode,
  network: IconMindmap,
  science: IconSparkle,
  trading: IconTrend,
  whiteboard: IconEdit,
  models3d: IconMindmap,
  cases: IconChecklist,
  languages: IconChat,
  timeline: IconPath,
};
