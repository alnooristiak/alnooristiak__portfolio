"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Check, Copy, Cpu, Layers, Server } from "lucide-react";
import type { CmsSection, PipelineNodeRecord } from "@/types/database";

type CustomNodeData = {
  record: PipelineNodeRecord;
  selected: boolean;
};

function AzurePipelineNode({ data }: NodeProps<Node<CustomNodeData>>) {
  const { record, selected } = data;
  return (
    <div
      className={`w-[210px] rounded-xl border p-3.5 shadow-md transition-all cursor-pointer ${
        selected
          ? "border-primary bg-slate-900 text-white ring-2 ring-primary/40"
          : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 hover:border-primary/70"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !bg-accent !border-slate-900"
      />
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
          {record.category}
        </span>
        <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
      </div>
      <div className="font-semibold text-sm leading-snug">{record.label}</div>
      <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
        {record.service_name}
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2 font-mono text-[10px]">
        <span className="text-slate-500 dark:text-slate-400">
          {record.metrics[0]?.label || "SLA"}
        </span>
        <span className="text-accent font-semibold">
          {record.metrics[0]?.value || "Healthy"}
        </span>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !bg-primary !border-slate-900"
      />
    </div>
  );
}

const nodeTypes = {
  azureNode: AzurePipelineNode,
};

export function PipelineArchitecture({
  nodes: pipelineRecords,
  summarySection,
}: {
  nodes: PipelineNodeRecord[];
  summarySection?: CmsSection;
}) {
  const sorted = useMemo(
    () => [...pipelineRecords].sort((a, b) => a.sort_order - b.sort_order),
    [pipelineRecords]
  );

  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id || "");
  const [copied, setCopied] = useState(false);

  const selectedRecord =
    sorted.find((n) => n.id === selectedId) || sorted[0] || null;

  const rfNodes: Node<CustomNodeData>[] = useMemo(
    () =>
      sorted.map((rec, index) => ({
        id: rec.id,
        type: "azureNode",
        position: {
          x: rec.position_x ?? index * 250 + 20,
          y: rec.position_y ?? 100,
        },
        data: {
          record: rec,
          selected: rec.id === selectedRecord?.id,
        },
      })),
    [sorted, selectedRecord?.id]
  );

  const rfEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      edges.push({
        id: `edge-${sorted[i].id}-${sorted[i + 1].id}`,
        source: sorted[i].id,
        target: sorted[i + 1].id,
        animated: true,
        style: { stroke: "#0078D4", strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#10B981",
        },
      });
    }
    return edges;
  }, [sorted]);

  const handleCopyCode = async () => {
    if (!selectedRecord?.code_snippet) return;
    await navigator.clipboard.writeText(selectedRecord.code_snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="architecture" className="py-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            // 02. Interactive System Architecture
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {summarySection?.title || "Medallion Lakehouse & MLOps Topology"}
          </h2>
        </div>
        <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-1 max-w-full">
          {sorted.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                selectedRecord?.id === n.id
                  ? "border-primary bg-primary/15 text-primary font-semibold"
                  : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/50"
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      </div>

      {summarySection && (
        <div
          className="cms-prose mb-5 text-sm text-slate-600 dark:text-slate-300 max-w-3xl"
          dangerouslySetInnerHTML={{ __html: summarySection.content_html }}
        />
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* React Flow Canvas */}
        <div className="lg:col-span-7 min-w-0 h-[300px] sm:h-[430px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 overflow-hidden shadow-sm">
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.45}
            maxZoom={1.4}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={22} size={1} color="#334155" />
            <Controls className="!bg-slate-900 !border-slate-700 !text-slate-200" />
          </ReactFlow>
        </div>

        {/* Node Telemetry & Code Inspector */}
        <div className="lg:col-span-5 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface/95 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
          {selectedRecord ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent">
                    <Layers className="h-3.5 w-3.5" />
                    {selectedRecord.category}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    {selectedRecord.label}
                  </h3>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Server className="h-3 w-3 text-primary" />
                    {selectedRecord.service_name}
                  </p>
                </div>
                <span className="rounded-md bg-accent/15 border border-accent/30 px-2 py-0.5 font-mono text-[11px] text-accent">
                  ACTIVE
                </span>
              </div>

              <div
                className="cms-prose text-sm text-slate-700 dark:text-slate-300"
                dangerouslySetInnerHTML={{
                  __html: selectedRecord.description_html,
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {selectedRecord.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-2.5"
                  >
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {m.label}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-primary" />
                    snippet.{selectedRecord.code_language}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 hover:bg-slate-800 text-slate-300"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-accent" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed text-sky-200 max-h-44">
                  <code>{selectedRecord.code_snippet}</code>
                </pre>
              </div>
            </div>
          ) : (
            <p className="font-mono text-xs text-slate-500">
              Select a pipeline node to inspect telemetry.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
