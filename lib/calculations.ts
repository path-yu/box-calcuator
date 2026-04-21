// Types for the calculator
export interface Equipment {
  width: number;
  height: number;
  depth: number;
  weight: number;
}

export interface Attachment {
  id: string;
  name: string;
  protrusionX: number;
  protrusionY: number;
  protrusionZ: number;
  weight: number;
}

export interface CalculationResult {
  innerBoxWidth: number;
  innerBoxHeight: number;
  innerBoxDepth: number;
  outerBoxWidth: number;
  outerBoxHeight: number;
  outerBoxDepth: number;
  totalWeight: number;
  wallThickness: number;
  materialThickness: number;
  recommendations: string[];
  structuralSuggestions: StructuralSuggestion[];
}

export interface StructuralSuggestion {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  component: string;
}

export function calculateBox(
  equipment: Equipment,
  attachments: Attachment[] = [],
  wallThickness: number = 0.15,
  materialThickness: number = 0.05
): CalculationResult {
  // Calculate inner box (equipment footprint)
  let innerBoxWidth = equipment.width;
  let innerBoxHeight = equipment.height;
  let innerBoxDepth = equipment.depth;

  // Calculate protrusions from attachments
  let maxProtrusionX = 0;
  let maxProtrusionY = 0;
  let maxProtrusionZ = 0;
  let attachmentWeight = 0;

  attachments.forEach((att) => {
    maxProtrusionX = Math.max(maxProtrusionX, att.protrusionX);
    maxProtrusionY = Math.max(maxProtrusionY, att.protrusionY);
    maxProtrusionZ = Math.max(maxProtrusionZ, att.protrusionZ);
    attachmentWeight += att.weight;
  });

  // Add clearance for protrusions (5% safety margin)
  const protrustionClearance = 0.05;
  innerBoxWidth = equipment.width + maxProtrusionX + protrustionClearance;
  innerBoxHeight = equipment.height + maxProtrusionY + protrustionClearance;
  innerBoxDepth = equipment.depth + maxProtrusionZ + protrustionClearance;

  // Calculate outer box (add wall thickness on all sides)
  const outerBoxWidth = innerBoxWidth + wallThickness * 2;
  const outerBoxHeight = innerBoxHeight + wallThickness * 2;
  const outerBoxDepth = innerBoxDepth + wallThickness * 2;

  const totalWeight = equipment.weight + attachmentWeight;

  // Generate recommendations
  const recommendations: string[] = [];
  const structuralSuggestions: StructuralSuggestion[] = [];

  // Weight-based recommendations
  if (totalWeight > 500) {
    recommendations.push('Heavy load detected: Consider reinforced corner joints');
    structuralSuggestions.push({
      id: 'weight-1',
      title: 'Reinforced Corners',
      description: `With a total weight of ${totalWeight.toFixed(1)} kg, reinforced corner brackets are recommended for durability and stability.`,
      severity: 'warning',
      component: 'Corner Joints',
    });
  }

  if (totalWeight > 1000) {
    recommendations.push('Very heavy load: Recommend using internal bracing');
    structuralSuggestions.push({
      id: 'weight-2',
      title: 'Internal Bracing Required',
      description: `This load (${totalWeight.toFixed(1)} kg) requires internal cross-bracing to prevent deformation.`,
      severity: 'critical',
      component: 'Internal Structure',
    });
  }

  // Dimension-based recommendations
  const aspectRatio = outerBoxWidth / outerBoxHeight;
  if (aspectRatio > 3 || aspectRatio < 0.33) {
    recommendations.push('Unbalanced dimensions: Consider reinforcing longer sides');
    structuralSuggestions.push({
      id: 'aspect-1',
      title: 'Aspect Ratio Concern',
      description: `Aspect ratio of ${aspectRatio.toFixed(2)} suggests potential stability issues. Reinforce longer sides.`,
      severity: 'warning',
      component: 'Overall Structure',
    });
  }

  // Protrusion-based recommendations
  if (maxProtrusionX > 0 || maxProtrusionY > 0 || maxProtrusionZ > 0) {
    recommendations.push('Attachments detected: Ensure adequate clearance and securing mechanisms');
    structuralSuggestions.push({
      id: 'protrusion-1',
      title: 'Attachment Clearance',
      description: `Protruding attachments detected. Ensure ${(protrustionClearance * 100).toFixed(1)}% clearance and secure all mounting points.`,
      severity: 'info',
      component: 'Attachment Points',
    });
  }

  // Volume-based recommendation
  const volume =
    (innerBoxWidth * innerBoxHeight * innerBoxDepth) / 1000; // in liters
  if (volume > 500) {
    recommendations.push('Large volume: Consider ventilation or access ports');
    structuralSuggestions.push({
      id: 'volume-1',
      title: 'Ventilation Suggested',
      description: `Box volume is ${volume.toFixed(1)} L. Consider ventilation ports for equipment heat dissipation.`,
      severity: 'info',
      component: 'Design Features',
    });
  }

  // Wall thickness recommendation
  if (wallThickness < 0.1) {
    structuralSuggestions.push({
      id: 'wall-1',
      title: 'Thin Wall Warning',
      description: `Current wall thickness (${(wallThickness * 100).toFixed(1)} mm) may be insufficient for structural integrity.`,
      severity: 'warning',
      component: 'Material Thickness',
    });
  }

  return {
    innerBoxWidth: Math.round(innerBoxWidth * 100) / 100,
    innerBoxHeight: Math.round(innerBoxHeight * 100) / 100,
    innerBoxDepth: Math.round(innerBoxDepth * 100) / 100,
    outerBoxWidth: Math.round(outerBoxWidth * 100) / 100,
    outerBoxHeight: Math.round(outerBoxHeight * 100) / 100,
    outerBoxDepth: Math.round(outerBoxDepth * 100) / 100,
    totalWeight: Math.round(totalWeight * 100) / 100,
    wallThickness: Math.round(wallThickness * 100) / 100,
    materialThickness: Math.round(materialThickness * 100) / 100,
    recommendations,
    structuralSuggestions,
  };
}

export function calculateVolume(width: number, height: number, depth: number): number {
  return Math.round((width * height * depth) / 1000 * 100) / 100; // in liters
}

export function calculateSurfaceArea(width: number, height: number, depth: number): number {
  return Math.round((2 * (width * height + height * depth + depth * width)) * 100) / 100;
}
