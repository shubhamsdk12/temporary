import { useState, useEffect, useRef } from "react";
import { 
  Network, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Shield, 
  Globe, 
  Server, 
  Key, 
  Target, 
  Bug, 
  Info, 
  X,
  ExternalLink,
  Search
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import { graphNodes, graphLinks, apkRecords, campaigns } from "../data/mockData";
import type { GraphNode, GraphLink } from "../data/mockData";

// Type definitions for layout
interface LayoutNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx?: number | null;
  fy?: number | null;
}

type NodeDetails =
  | (Record<string, never> & { kind?: never })
  | typeof apkRecords[number]
  | typeof campaigns[number]
  | { name: string; apkCount: number };

const getEndpointId = (endpoint: string | { id: string }) =>
  typeof endpoint === "string" ? endpoint : endpoint.id;

export default function RelationshipGraph() {
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    apk: true,
    domain: true,
    ip: true,
    certificate: true,
    campaign: true,
    family: true,
  });

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);
  const [nodes, setNodes] = useState<LayoutNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const nodesRef = useRef<LayoutNode[]>([]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Initialize nodes and run a force layout simulation
  useEffect(() => {
    // Width and height of the simulation space
    const width = 800;
    const height = 600;

    // Filter nodes and links based on filters
    const filteredNodeIds = new Set(
      graphNodes
        .filter((n) => activeFilters[n.type])
        .map((n) => n.id)
    );

    const initialNodes: LayoutNode[] = graphNodes
      .filter((n) => activeFilters[n.type])
      .map((n) => {
        // Find existing node to preserve position if possible
        const existing = nodesRef.current.find((prev) => prev.id === n.id);
        if (existing) return { ...existing };

        // Position nodes in a circle based on type to start
        let radius = 180;
        const angle = Math.random() * Math.PI * 2;
        if (n.type === "campaign") radius = 50;
        else if (n.type === "family") radius = 100;
        else if (n.type === "apk") radius = 150;
        
        return {
          ...n,
          x: width / 2 + radius * Math.cos(angle),
          y: height / 2 + radius * Math.sin(angle),
          vx: 0,
          vy: 0,
        };
      });

    const initialLinks = graphLinks.filter(
      (l) => {
        const sourceId = getEndpointId(l.source);
        const targetId = getEndpointId(l.target);
        return filteredNodeIds.has(sourceId) && filteredNodeIds.has(targetId);
      }
    );

    setNodes(initialNodes);
    setLinks(initialLinks);

    // Simple physics simulation parameters
    const k = 0.08; // spring constant
    const rep = 800; // repulsion charge
    const damp = 0.85; // velocity damping
    const gravity = 0.01; // center gravity

    let ticks = 0;
    const updatePhysics = () => {
      if (ticks > 250) return; // Cool down simulation

      setNodes((prevNodes) => {
        if (prevNodes.length === 0) return prevNodes;

        // Create deep copy for calculations
        const nextNodes = prevNodes.map((n) => ({ ...n }));

        // 1. Repulsion between all nodes
        for (let i = 0; i < nextNodes.length; i++) {
          const n1 = nextNodes[i];
          for (let j = i + 1; j < nextNodes.length; j++) {
            const n2 = nextNodes[j];
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const distSq = dx * dx + dy * dy + 0.1;
            const dist = Math.sqrt(distSq);

            if (dist < 300) {
              const force = rep / distSq;
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;

              if (n1.fx === undefined || n1.fx === null) {
                n1.vx -= fx;
                n1.vy -= fy;
              }
              if (n2.fx === undefined || n2.fx === null) {
                n2.x += fx;
                n2.y += fy;
              }
            }
          }
        }

        // 2. Attraction along links
        initialLinks.forEach((link) => {
          const sourceId = getEndpointId(link.source);
          const targetId = getEndpointId(link.target);

          const n1 = nextNodes.find((n) => n.id === sourceId);
          const n2 = nextNodes.find((n) => n.id === targetId);

          if (n1 && n2) {
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;
            const desiredDist = 120;
            const force = (dist - desiredDist) * k;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (n1.fx === undefined || n1.fx === null) {
              n1.vx += fx;
              n1.vy += fy;
            }
            if (n2.fx === undefined || n2.fx === null) {
              n2.vx -= fx;
              n2.vy -= fy;
            }
          }
        });

        // 3. Gravity and update positions
        nextNodes.forEach((n) => {
          if (n.id === draggedNodeId) return; // Keep fixed during dragging

          // Gravity towards center
          const dx = width / 2 - n.x;
          const dy = height / 2 - n.y;
          n.vx += dx * gravity;
          n.vy += dy * gravity;

          // Apply velocity and damp
          n.vx *= damp;
          n.vy *= damp;
          n.x += n.vx;
          n.y += n.vy;

          // Boundary checks
          n.x = Math.max(40, Math.min(width - 40, n.x));
          n.y = Math.max(40, Math.min(height - 40, n.y));
        });

        return nextNodes;
      });

      ticks++;
      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [activeFilters, draggedNodeId]);

  // Handle zooming & panning
  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.15, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.4));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as SVGElement).tagName === "svg" || (e.target as SVGElement).id === "grid-overlay") {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    } else if (draggedNodeId) {
      // Node dragging
      const svg = e.currentTarget.querySelector("svg");
      if (!svg) return;

      const rect = svg.getBoundingClientRect();
      // Translate screen coordinates to SVG coordinates
      const clickX = (e.clientX - rect.left - pan.x) / zoom;
      const clickY = (e.clientY - rect.top - pan.y) / zoom;

      setNodes((prevNodes) =>
        prevNodes.map((n) =>
          n.id === draggedNodeId ? { ...n, x: clickX, y: clickY, vx: 0, vy: 0 } : n
        )
      );
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  const handleNodeDragStart = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDraggedNodeId(id);
  };

  // Toggle category
  const toggleFilter = (type: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  // Get matching icon based on node type
  const getNodeIcon = (type: string, size = 16) => {
    switch (type) {
      case "apk": return <Bug size={size} className="text-cyan-400" />;
      case "domain": return <Globe size={size} className="text-amber-400" />;
      case "ip": return <Server size={size} className="text-red-400" />;
      case "certificate": return <Key size={size} className="text-purple-400" />;
      case "campaign": return <Target size={size} className="text-blue-400" />;
      case "family": return <Shield size={size} className="text-emerald-400" />;
      default: return <Info size={size} className="text-slate-400" />;
    }
  };

  // Selected node metadata details
  const getSelectedNodeDetails = () => {
    if (!selectedNodeId) return null;
    const node = nodes.find((n) => n.id === selectedNodeId);
    if (!node) return null;

    // Search inside apkRecords, campaigns, etc.
    let extraInfo: NodeDetails = {};
    if (node.type === "apk") {
      extraInfo = apkRecords.find((a) => a.id === node.id) || {};
    } else if (node.type === "campaign") {
      extraInfo = campaigns.find((c) => c.id === node.id) || {};
    } else if (node.type === "family") {
      const relatedCount = apkRecords.filter((a) => a.malwareFamily === node.label).length;
      extraInfo = { name: node.label, apkCount: relatedCount };
    }

    const connectedLinks = links.filter(
      (l) => {
        const sourceId = getEndpointId(l.source);
        const targetId = getEndpointId(l.target);
        return sourceId === node.id || targetId === node.id;
      }
    );

    return {
      node,
      extraInfo,
      connections: connectedLinks.map((l) => {
        const sourceId = getEndpointId(l.source);
        const targetId = getEndpointId(l.target);
        const otherId = sourceId === node.id ? targetId : sourceId;
        const otherNode = nodes.find((n) => n.id === otherId);
        return {
          relation: l.label,
          targetNode: otherNode,
        };
      }).filter(c => c.targetNode !== undefined),
    };
  };

  const details = getSelectedNodeDetails();
  const apkInfo = details?.node.type === "apk" ? (details.extraInfo as typeof apkRecords[number]) : null;
  const campaignInfo = details?.node.type === "campaign" ? (details.extraInfo as typeof campaigns[number]) : null;
  const familyInfo = details?.node.type === "family" ? (details.extraInfo as { name: string; apkCount: number }) : null;

  // Search filter
  const filteredNodes = nodes.filter((n) =>
    n.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AnimatedPage>
      <div className="flex flex-col h-[calc(100vh-80px)]">
        <PageHeader
          category="Threat Intelligence"
          title="Infrastructure Relationship Graph"
          subtitle="Explore links between APK files, malware families, domains, certificates, and IP addresses."
        />

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4 p-4 bg-[#0c1222] border border-white/[0.06] rounded-xl">
          <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-1.5 w-72">
            <Search size={14} className="text-slate-500" />
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-slate-300 placeholder:text-slate-600 outline-none flex-1"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="text-slate-500 hover:text-slate-300">
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { type: "campaign", label: "Campaigns", color: "border-blue-500/30 text-blue-400 bg-blue-500/5", activeColor: "border-blue-500 bg-blue-500/20 text-blue-300" },
              { type: "family", label: "Malware Families", color: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5", activeColor: "border-emerald-500 bg-emerald-500/20 text-emerald-300" },
              { type: "apk", label: "APKs", color: "border-cyan-500/30 text-cyan-400 bg-cyan-500/5", activeColor: "border-cyan-500 bg-cyan-500/20 text-cyan-300" },
              { type: "domain", label: "Domains", color: "border-amber-500/30 text-amber-400 bg-amber-500/5", activeColor: "border-amber-500 bg-amber-500/20 text-amber-300" },
              { type: "ip", label: "IPs", color: "border-red-500/30 text-red-400 bg-red-500/5", activeColor: "border-red-500 bg-red-500/20 text-red-300" },
              { type: "certificate", label: "Certificates", color: "border-purple-500/30 text-purple-400 bg-purple-500/5", activeColor: "border-purple-500 bg-purple-500/20 text-purple-300" },
            ].map((btn) => (
              <button
                key={btn.type}
                onClick={() => toggleFilter(btn.type)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-150 cursor-pointer ${
                  activeFilters[btn.type] ? btn.activeColor : btn.color + " opacity-50 hover:opacity-85"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Graph Display Area */}
        <div className="flex-1 flex gap-4 overflow-hidden min-h-0">
          <div 
            ref={containerRef}
            className="flex-1 bg-[#090f1e] border border-white/[0.06] rounded-xl relative overflow-hidden cursor-grab active:cursor-grabbing select-none cyber-grid"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Control Panel overlay */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 bg-[#0c1222]/90 border border-white/[0.08] p-1.5 rounded-lg backdrop-blur">
              <button onClick={handleZoomIn} className="p-1.5 hover:bg-white/[0.06] rounded text-slate-400 hover:text-white cursor-pointer" title="Zoom In">
                <ZoomIn size={15} />
              </button>
              <button onClick={handleZoomOut} className="p-1.5 hover:bg-white/[0.06] rounded text-slate-400 hover:text-white cursor-pointer" title="Zoom Out">
                <ZoomOut size={15} />
              </button>
              <button onClick={handleReset} className="p-1.5 hover:bg-white/[0.06] rounded text-slate-400 hover:text-white cursor-pointer" title="Reset View">
                <Maximize2 size={14} />
              </button>
            </div>

            {/* SVG Viewport */}
            <svg className="w-full h-full">
              <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                {/* 1. Links */}
                {links.map((link, idx) => {
                  const sourceNode = nodes.find((n) => n.id === getEndpointId(link.source));
                  const targetNode = nodes.find((n) => n.id === getEndpointId(link.target));
                  
                  if (!sourceNode || !targetNode) return null;

                  return (
                    <g key={`link-${idx}`} className="opacity-45 hover:opacity-100 transition-opacity group">
                      <line
                        x1={sourceNode.x}
                        y1={sourceNode.y}
                        x2={targetNode.x}
                        y2={targetNode.y}
                        stroke="#1e293b"
                        strokeWidth={1.5}
                      />
                      {/* Relationship Label on Hover */}
                      <text
                        x={(sourceNode.x + targetNode.x) / 2}
                        y={(sourceNode.y + targetNode.y) / 2 - 4}
                        fill="#64748b"
                        fontSize={8}
                        textAnchor="middle"
                        className="hidden group-hover:block font-mono"
                      >
                        {link.label}
                      </text>
                    </g>
                  );
                })}

                {/* 2. Nodes */}
                {filteredNodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const isSearchResult = searchTerm !== "" && node.label.toLowerCase().includes(searchTerm.toLowerCase());

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      className="cursor-pointer group"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(node.id);
                      }}
                      onMouseDown={(e) => handleNodeDragStart(node.id, e)}
                    >
                      {/* Glow for selected/searched */}
                      {(isSelected || isSearchResult) && (
                        <circle
                          r={node.val * 2.5 + 8}
                          fill="transparent"
                          stroke={isSelected ? "#06b6d4" : "#ffffff"}
                          strokeWidth={2}
                          strokeDasharray="4 2"
                          className="animate-[spin_20s_linear_infinite]"
                        />
                      )}

                      {/* Main node bubble */}
                      <circle
                        r={node.val * 2 + 4}
                        fill="#0c1222"
                        stroke={node.color}
                        strokeWidth={isSelected ? 3 : 2}
                        className="transition-all duration-200"
                      />

                      {/* Icon overlay inside node */}
                      <g transform={`translate(-8, -8)`} className="pointer-events-none">
                        {getNodeIcon(node.type, 16)}
                      </g>

                      {/* Node label */}
                      <text
                        y={node.val * 2 + 18}
                        fill={isSelected ? "#06b6d4" : "#cbd5e1"}
                        fontSize={10}
                        fontWeight={isSelected ? "bold" : "normal"}
                        textAnchor="middle"
                        className="font-medium drop-shadow-md select-none pointer-events-none"
                      >
                        {node.label.length > 20 ? node.label.substring(0, 17) + "..." : node.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Right Inspector Panel */}
          <div className="w-[340px] bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col overflow-y-auto">
            {!details ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500">
                <Network size={36} className="text-slate-700 mb-3 animate-pulse" />
                <h4 className="text-sm font-semibold text-slate-400 mb-1">Node Inspector</h4>
                <p className="text-xs max-w-[200px]">
                  Click on any node in the relationship graph to inspect its parameters.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-5 h-full">
                {/* Header */}
                <div className="flex items-start justify-between border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-white/[0.04] rounded-lg">
                      {getNodeIcon(details.node.type, 18)}
                    </span>
                    <div>
                      <div className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                        {details.node.type}
                      </div>
                      <h3 className="text-sm font-bold text-white leading-tight break-all">
                        {details.node.label}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedNodeId(null)}
                    className="p-1 hover:bg-white/[0.06] rounded text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Details Section */}
                <div className="flex flex-col gap-4">
                  {details.node.type === "apk" && (
                    <div className="flex flex-col gap-3 bg-[#090f1e] p-3 rounded-lg border border-white/[0.04]">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Package Name</div>
                        <div className="text-xs text-slate-300 font-mono break-all">{apkInfo?.packageName}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Risk Score</div>
                        <div className={`text-sm font-bold ${
                          (apkInfo?.riskScore ?? 0) >= 80 ? "text-red-400" : (apkInfo?.riskScore ?? 0) >= 50 ? "text-orange-400" : "text-emerald-400"
                        }`}>
                          {apkInfo?.riskScore}/100 ({apkInfo?.severity})
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">SHA256</div>
                        <div className="text-[10px] text-slate-400 font-mono break-all leading-relaxed">
                          {apkInfo?.sha256}
                        </div>
                      </div>
                      <a
                        href={`/investigations/${details.node.id}`}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-3 bg-cyan-500/[0.08] hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold rounded-lg border border-cyan-500/30 transition-all text-center mt-1"
                      >
                        Open Full Investigation <ExternalLink size={12} />
                      </a>
                    </div>
                  )}

                  {details.node.type === "campaign" && (
                    <div className="flex flex-col gap-3 bg-[#090f1e] p-3 rounded-lg border border-white/[0.04]">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Status</div>
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                          campaignInfo?.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-cyan-500/10 text-cyan-400"
                        }`}>
                          {campaignInfo?.status}
                        </span>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Target Banks</div>
                        <div className="text-xs text-slate-300 flex flex-wrap gap-1 mt-1">
                          {campaignInfo?.targetBanks?.map((bank) => (
                            <span key={bank} className="px-1.5 py-0.5 bg-white/[0.03] border border-white/[0.06] rounded text-[10px]">
                              {bank}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Timeline</div>
                        <div className="text-xs text-slate-300">Detected: {campaignInfo?.detectedDate}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Infrastructure</div>
                        <div className="text-xs text-slate-300">{campaignInfo?.infrastructure} registered domains/IPs</div>
                      </div>
                      <a
                        href={`/campaigns/${details.node.id}`}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-3 bg-blue-500/[0.08] hover:bg-blue-500/20 text-blue-400 text-xs font-semibold rounded-lg border border-blue-500/30 transition-all text-center mt-1"
                      >
                        Inspect Campaign <ExternalLink size={12} />
                      </a>
                    </div>
                  )}

                  {details.node.type === "family" && (
                    <div className="flex flex-col gap-3 bg-[#090f1e] p-3 rounded-lg border border-white/[0.04]">
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Tracked Samples</div>
                        <div className="text-xs text-slate-300">{familyInfo?.apkCount} active APKs</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500 uppercase font-semibold">Severity Class</div>
                        <div className="text-xs text-red-400 font-bold">CRITICAL / HIGH</div>
                      </div>
                    </div>
                  )}

                  {!["apk", "campaign", "family"].includes(details.node.type) && (
                    <div className="flex flex-col gap-3 bg-[#090f1e] p-3 rounded-lg border border-white/[0.04]">
                      <div className="text-xs text-slate-400 italic">
                        Indicators of Compromise (IoC) linked to analyzed malicious payloads.
                      </div>
                    </div>
                  )}
                </div>

                {/* Connections Section */}
                <div className="flex-1 flex flex-col min-h-0 border-t border-white/[0.06] pt-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    Direct Connections ({details.connections.length})
                  </h4>
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {details.connections.map((c, idx) => (
                      <div
                        key={idx}
                        onClick={() => setSelectedNodeId(c.targetNode!.id)}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.05] hover:border-white/[0.08] transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {getNodeIcon(c.targetNode!.type, 13)}
                          <span className="text-xs text-slate-300 truncate max-w-[140px] font-medium">
                            {c.targetNode!.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono uppercase bg-slate-500/10 text-slate-400 px-1.5 py-0.5 rounded tracking-wider border border-slate-500/20">
                            {c.relation}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
