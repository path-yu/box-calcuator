export const translations = {
  en: {
    header: {
      title: 'Industrial Box Calculator',
      subtitle: 'Design and optimize custom equipment enclosures',
    },
    equipment: {
      title: 'Equipment Dimensions',
      subtitle: 'Specify the physical dimensions of your equipment',
      width: 'Width (m)',
      height: 'Height (m)',
      depth: 'Depth (m)',
      weight: 'Weight (kg)',
      volume: 'Volume',
      surfaceArea: 'Surface Area',
    },
    attachments: {
      title: 'Attachments & Protrusions',
      subtitle: 'Add equipment attachments that protrude from the main body',
      name: 'Name',
      protrusionX: 'Protrusion X (m)',
      protrusionY: 'Protrusion Y (m)',
      protrusionZ: 'Protrusion Z (m)',
      weight: 'Weight (kg)',
      addAttachment: 'Add Attachment',
    },
    materials: {
      title: 'Material Settings',
      wallThickness: 'Wall Thickness (m)',
      clearance: 'Material Clearance (m)',
    },
    results: {
      title: 'Box Dimensions',
      subtitle: 'Calculated box specifications based on your equipment',
      innerDimensions: 'Inner Box (Equipment Space)',
      outerDimensions: 'Outer Box (With Walls)',
      totalWeight: 'Total Weight',
    },
  },
  zh: {
    header: {
      title: '工业箱体计算器',
      subtitle: '设计和优化自定义设备外壳',
    },
    equipment: {
      title: '设备尺寸',
      subtitle: '指定设备的物理尺寸',
      width: '宽度 (m)',
      height: '高度 (m)',
      depth: '深度 (m)',
      weight: '重量 (kg)',
      volume: '体积',
      surfaceArea: '表面积',
    },
    attachments: {
      title: '附件和突起',
      subtitle: '添加从主体突出的设备附件',
      name: '名称',
      protrusionX: '突起 X (m)',
      protrusionY: '突起 Y (m)',
      protrusionZ: '突起 Z (m)',
      weight: '重量 (kg)',
      addAttachment: '添加附件',
    },
    materials: {
      title: '材料设置',
      wallThickness: '墙壁厚度 (m)',
      clearance: '材料间隙 (m)',
    },
    results: {
      title: '箱体尺寸',
      subtitle: '基于您的设备计算的箱体规格',
      innerDimensions: '内箱（设备空间）',
      outerDimensions: '外箱（包括墙壁）',
      totalWeight: '总重量',
    },
  },
};

export type Locale = 'en' | 'zh';
