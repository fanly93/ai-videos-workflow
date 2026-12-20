import React from 'react';
import {TimelineManifest} from '../types';

export interface ProjectEntry {
  id: string;
  component: React.FC;
  manifest: TimelineManifest;
}

// Register generated video compositions here (see skills/knowledge-video/SKILL.md).
export const PROJECT_REGISTRY: ProjectEntry[] = [];
