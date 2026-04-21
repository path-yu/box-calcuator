"use client";

import React, { Suspense, useRef, useState } from "react";
import * as THREE from "three"; // <--- 添加这一行
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  Edges,
  Center,
  Html,
  PivotControls,
  Environment,
  ContactShadows,
} from "@react-three/drei";

// --- 类型定义 ---
interface Attachment {
  id: string;
  width: number;
  height: number;
  depth: number;
  label: string;
  color: string;
  position: [number, number, number];
}

interface BoxData {
  innerBoxWidth: number;
  innerBoxHeight: number;
  innerBoxDepth: number;
  outerBoxWidth: number;
  outerBoxHeight: number;
  outerBoxDepth: number;
}

// --- 默认数据 ---
const DEFAULT_BOX: BoxData = {
  innerBoxWidth: 1.55,
  innerBoxHeight: 1.25,
  innerBoxDepth: 0.85,
  outerBoxWidth: 1.85,
  outerBoxHeight: 1.55,
  outerBoxDepth: 1.15,
};

const DEFAULT_ATTACHMENTS: Attachment[] = [
  {
    id: "1",
    label: "变压器",
    width: 0.4,
    height: 0.5,
    depth: 0.4,
    color: "#ef4444",
    position: [-0.4, -0.375, 0],
  },
  {
    id: "2",
    label: "控制柜",
    width: 0.3,
    height: 0.6,
    depth: 0.3,
    color: "#f59e0b",
    position: [0.4, -0.325, 0.1],
  },
  {
    id: "3",
    label: "散热模块",
    width: 0.2,
    height: 0.2,
    depth: 0.1,
    color: "#10b981",
    position: [0, 0.2, -0.2],
  },
];

interface DraggableAttachmentProps {
  item: {
    id: string;
    width: number;
    height: number;
    depth: number;
    label: string;
    color: string;
    position: [number, number, number];
  };
  allAttachments: any[];
  containerBox: { w: number; h: number; d: number };
  onUpdate?: () => void; // 用于通知父组件重新计算外壳边界
}

export function DraggableAttachment({ item, allAttachments, containerBox, onUpdate }: DraggableAttachmentProps) {
  const [isColliding, setIsColliding] = useState(false);
  // 使用 ref 存储矩阵，避免 React 渲染循环导致的位移叠加
  const matrix = new THREE.Matrix4().makeTranslation(...item.position);

  const handleDrag = (local: THREE.Matrix4) => {
    // 1. 提取拖拽后的新坐标
    const newPos = new THREE.Vector3();
    newPos.setFromMatrixPosition(local);

    // 2. 箱体边界计算 (限制中心点坐标)
    const limitX = Math.max(0, (containerBox.w - item.width) / 2);
    const limitY = Math.max(0, (containerBox.h - item.height) / 2);
    const limitZ = Math.max(0, (containerBox.d - item.depth) / 2);

    const targetX = Math.max(-limitX, Math.min(limitX, newPos.x));
    const targetY = Math.max(-limitY, Math.min(limitY, newPos.y));
    const targetZ = Math.max(-limitZ, Math.min(limitZ, newPos.z));

    // 3. 附件间碰撞检测 (AABB)
    const currentBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(targetX, targetY, targetZ),
      new THREE.Vector3(item.width, item.height, item.depth)
    );

    let collisionDetected = false;
    allAttachments.forEach((other) => {
      if (other.id === item.id) return;
      
      const otherBox = new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(...other.position),
        new THREE.Vector3(other.width, other.height, other.depth)
      );

      if (currentBox.intersectsBox(otherBox)) {
        collisionDetected = true;
      }
    });

    setIsColliding(collisionDetected);

    // 4. 同步数据
    // 注意：在 3D 渲染回调中，直接修改引用对象的 position 以确保 BoxVisualizer 能拿到最新值
    item.position = [targetX, targetY, targetZ];
    
    // 如果有碰撞，可以根据需求决定是否阻止位置更新
    // 这里我们采取“视觉警告”方案：允许移动但变红，这样用户体验更好
    if (onUpdate) onUpdate(); 
  };

  return (
    <PivotControls
      matrix={matrix}
      autoTransform={true}      // 必须开启，由控制器处理子组件变换
      disableRotations={true}   // 禁用旋转，防止边界计算失效
      disableScaling={true}     // 禁用缩放
      anchor={[0, 0, 0]}
      depthTest={false}
      fixed={true}
      scale={75}                // 手柄大小（像素）
      onDrag={handleDrag}
    >
      <mesh castShadow>
        <boxGeometry args={[item.width, item.height, item.depth]} />
        <meshStandardMaterial 
          color={isColliding ? "#ff4444" : item.color} 
          metalness={0.6} 
          roughness={0.2}
          transparent
          opacity={isColliding ? 0.8 : 1}
        />
        <Edges color={isColliding ? "#ff0000" : "white"} stroke={2} />
        
        {/* 尺寸标签 */}
        <Html distanceFactor={3} position={[0, item.height / 2 + 0.1, 0]} center>
          <div className={`px-2 py-1 rounded text-[10px] transition-colors shadow-lg border ${
            isColliding ? 'bg-red-600 border-red-400' : 'bg-slate-800 border-slate-600'
          } text-white pointer-events-none`}>
            <div className="font-bold">{item.label}</div>
            <div>{item.width}×{item.height}×{item.depth}m</div>
          </div>
        </Html>
      </mesh>
    </PivotControls>
  );
}
// --- 主组件 ---
export function BoxVisualizer() {
  const [box] = useState<BoxData>(DEFAULT_BOX);
  const [attachments] = useState<Attachment[]>(DEFAULT_ATTACHMENTS);
  // 定义容器边界数据
  const containerBox = {
    w: box.innerBoxWidth,
    h: box.innerBoxHeight,
    d: box.innerBoxDepth,
  };
  // 1. 实时计算能容纳所有附件的最小包围盒
  const getOptimalBox = () => {
    if (attachments.length === 0)
      return { width: 1, height: 1, depth: 1, center: [0, 0, 0] };

    let minX = Infinity,
      maxX = -Infinity;
    let minY = Infinity,
      maxY = -Infinity;
    let minZ = Infinity,
      maxZ = -Infinity;

    attachments.forEach((item) => {
      // 计算每个附件的 6 个面边界
      const halfW = item.width / 2;
      const halfH = item.height / 2;
      const halfD = item.depth / 2;

      minX = Math.min(minX, item.position[0] - halfW);
      maxX = Math.max(maxX, item.position[0] + halfW);
      minY = Math.min(minY, item.position[1] - halfH);
      maxY = Math.max(maxY, item.position[1] + halfH);
      minZ = Math.min(minZ, item.position[2] - halfD);
      maxZ = Math.max(maxZ, item.position[2] + halfD);
    });

    // 添加安全余量 (例如每边留 0.1m)
    const padding = 0.2;
    const width = maxX - minX + padding;
    const height = maxY - minY + padding;
    const depth = maxZ - minZ + padding;

    // 计算中心点坐标
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;

    return { width, height, depth, center: [centerX, centerY, centerZ] };
  };

  const optimalBox = getOptimalBox();
  // 放在 BoxVisualizer 内部
  const getOptimalInnerBox = () => {
    if (attachments.length === 0) return { size: [1, 1, 1], center: [0, 0, 0] };

    let minX = Infinity,
      maxX = -Infinity;
    let minY = Infinity,
      maxY = -Infinity;
    let minZ = Infinity,
      maxZ = -Infinity;

    attachments.forEach((item) => {
      // 根据中心点坐标和长宽高计算六个面的极值
      const halfW = item.width / 2;
      const halfH = item.height / 2;
      const halfD = item.depth / 2;

      minX = Math.min(minX, item.position[0] - halfW);
      maxX = Math.max(maxX, item.position[0] + halfW);
      minY = Math.min(minY, item.position[1] - halfH);
      maxY = Math.max(maxY, item.position[1] + halfH);
      minZ = Math.min(minZ, item.position[2] - halfD);
      maxZ = Math.max(maxZ, item.position[2] + halfD);
    });

    // 计算最终尺寸（可以增加一点微小的 padding 避免模型重叠闪烁）
    const padding = 0.05;
    const width = maxX - minX + padding;
    const height = maxY - minY + padding;
    const depth = maxZ - minZ + padding;

    // 计算中心点（这很重要，因为 BoxGeometry 默认是中心对齐）
    const center = [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2];

    return { size: [width, height, depth], center };
  };

  const optimalInner = getOptimalInnerBox();
  return (
    <div className="flex flex-col w-full h-[600px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-900/50 border-b border-slate-800 backdrop-blur-md z-10">
        <div>
          <h2 className="text-white font-bold text-lg">3D 工业布局模拟器</h2>
          <p className="text-slate-400 text-xs">
            拖拽轴向手柄调整附件位置，滚轮缩放，右键平移
          </p>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <div className="text-slate-500 text-[10px] uppercase tracking-wider">
              内部空间
            </div>
            <div className="text-blue-400 font-mono text-sm">
              {box.innerBoxWidth} × {box.innerBoxHeight} × {box.innerBoxDepth} m
            </div>
          </div>
        </div>
      </div>

      {/* 3D 渲染区域 */}
      <div className="flex-grow relative">
        <Canvas shadows>
          <Suspense fallback={null}>
            {/* 相机配置 */}
            <PerspectiveCamera makeDefault position={[3, 3, 5]} fov={40} />
            <OrbitControls
              makeDefault
              minDistance={2}
              maxDistance={15}
              target={[0, 0, 0]}
            />

            {/* 环境光照 */}
            <Environment preset="city" />
            <ambientLight intensity={0.5} />
            <spotLight
              position={[5, 10, 5]}
              angle={0.3}
              penumbra={1}
              intensity={2}
              castShadow
            />

            <Center>
              {/* 外壳（极高透明度，仅展示轮廓） */}
              {/* 动态计算的外壳 */}
              {/* 动态计算的内部可用空间（蓝色网格感） */}
              <mesh position={optimalInner.center}>
                <boxGeometry args={optimalInner.size} />
                <meshStandardMaterial
                  color="#3b82f6"
                  transparent
                  opacity={0.03}
                />
                {/* 使用 Edges 显示虚线轮廓 */}
                <Edges
                  dashScale={4}
                  gapSize={2}
                  color="#3b82f6"
                  opacity={0.4}
                />
              </mesh>

              {/* 外壳可以基于 optimalInner 增加墙厚 */}
              <mesh position={optimalInner.center}>
                <boxGeometry
                  args={[
                    optimalInner.size[0] + 0.2, // 左右各加 10cm 墙厚
                    optimalInner.size[1] + 0.2,
                    optimalInner.size[2] + 0.2,
                  ]}
                />
                <meshStandardMaterial
                  color="#64748b"
                  transparent
                  opacity={0.05}
                />
                <Edges color="#475569" stroke={1} />
              </mesh>

              {/* 渲染所有可拖拽附件 */}
              {attachments.map((item) => (
                <DraggableAttachment
                  key={item.id}
                  item={item}
                  containerBox={optimalBox}
                  allAttachments={attachments}
                />
              ))}
            </Center>

            {/* 地面阴影和网格 */}
            <ContactShadows
              position={[0, -box.outerBoxHeight / 2, 0]}
              opacity={0.4}
              scale={10}
              blur={2}
              far={4.5}
            />
            <gridHelper
              args={[20, 40, 0x334155, 0x1e293b]}
              position={[0, -box.outerBoxHeight / 2, 0]}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* 底部操作提示 */}
      <div className="px-6 py-3 bg-slate-900/80 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
        <div className="flex gap-4">
          <span>● 红色: X轴 (Width)</span>
          <span>● 绿色: Y轴 (Height)</span>
          <span>● 蓝色: Z轴 (Depth)</span>
        </div>
        <div className="font-mono">PROJECTION: ISOMETRIC PERSPECTIVE</div>
      </div>
    </div>
  );
}
