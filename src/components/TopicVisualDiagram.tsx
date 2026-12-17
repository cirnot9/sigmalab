import { TOPIC_VISUAL_SPECS } from '../data/topicVisuals';
import { renderProcessAndQualityDiagram } from './diagrams/ProcessAndQualityDiagrams';
import { renderStatAndDesignDiagram } from './diagrams/StatAndDesignDiagrams';

interface TopicVisualDiagramProps {
  topicId: string;
}

/**
 * Publication-grade Swiss engineering visual diagram rendered directly inside
 * the hairline-divided LearnWorkspace knowledge sheet (flat surface, zero card nesting).
 */
export function TopicVisualDiagram({ topicId }: TopicVisualDiagramProps) {
  const spec = TOPIC_VISUAL_SPECS[topicId];
  if (!spec) return null;

  const visual =
    renderProcessAndQualityDiagram(spec.diagramType) ??
    renderStatAndDesignDiagram(spec.diagramType);

  if (!visual) return null;

  return (
    <figure className="space-y-3.5" data-testid="topic-visual-diagram">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums whitespace-nowrap shrink-0">
          图解
        </span>
        <h2 className="text-base font-bold text-[#0F172A]">{spec.title.replace(/^图解：/, '')}</h2>
      </div>

      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 sm:p-5 overflow-x-auto">
        {visual}
      </div>

      <figcaption className="text-xs text-[#475569] leading-relaxed max-w-[72ch]">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
