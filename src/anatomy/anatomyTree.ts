export type AnatomyNodeId = string

export type ZoomType = 'face' | 'hand' | 'foot'

export type AnatomyNode = {
  id: AnatomyNodeId
  labelEn: string
  labelAr: string
  parentId?: AnatomyNodeId
  childrenIds?: AnatomyNodeId[]
  svgSlug?: string
  side?: 'left' | 'right'
  zoomable?: ZoomType
}

const HEAD_ID = 'head'
const HANDS_ID = 'hands'
const FEET_ID = 'feet'

const FACE_CHILDREN: AnatomyNode[] = [
  { id: 'face.eye.left', labelEn: 'Left Eye', labelAr: 'العين اليسرى', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.eye.right', labelEn: 'Right Eye', labelAr: 'العين اليمنى', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.nose', labelEn: 'Nose', labelAr: 'الأنف', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.mouth', labelEn: 'Mouth', labelAr: 'الفم', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.jaw', labelEn: 'Jaw', labelAr: 'الفك', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.ear.left', labelEn: 'Left Ear', labelAr: 'الأذن اليسرى', parentId: HEAD_ID, svgSlug: 'head' },
  { id: 'face.ear.right', labelEn: 'Right Ear', labelAr: 'الأذن اليمنى', parentId: HEAD_ID, svgSlug: 'head' },
]

const HAND_CHILDREN_BASE: AnatomyNode[] = [
  { id: 'hand.thumb', labelEn: 'Thumb', labelAr: 'الإبهام', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.index-finger', labelEn: 'Index Finger', labelAr: 'السبابة', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.middle-finger', labelEn: 'Middle Finger', labelAr: 'الوسطى', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.ring-finger', labelEn: 'Ring Finger', labelAr: 'البنصر', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.pinky', labelEn: 'Pinky', labelAr: 'الخنصر', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.palm', labelEn: 'Palm', labelAr: 'راحة اليد', parentId: HANDS_ID, svgSlug: 'hands' },
  { id: 'hand.wrist', labelEn: 'Wrist', labelAr: 'الرسغ', parentId: HANDS_ID, svgSlug: 'hands' },
]

const HAND_CHILDREN: AnatomyNode[] = []

for (const side of ['left', 'right'] as const) {
  for (const child of HAND_CHILDREN_BASE) {
    HAND_CHILDREN.push({
      ...child,
      id: `${child.id}.${side}` as AnatomyNodeId,
      side,
    })
  }
}

const FOOT_CHILDREN_BASE: AnatomyNode[] = [
  { id: 'foot.big-toe', labelEn: 'Big Toe', labelAr: 'إصبع القدم الكبير', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.2nd-toe', labelEn: '2nd Toe', labelAr: 'الإصبع الثاني', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.3rd-toe', labelEn: '3rd Toe', labelAr: 'الإصبع الثالث', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.4th-toe', labelEn: '4th Toe', labelAr: 'الإصبع الرابع', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.pinky-toe', labelEn: 'Pinky Toe', labelAr: 'إصبع القدم الصغير', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.ball', labelEn: 'Ball', labelAr: 'مشط القدم', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.arch', labelEn: 'Arch', labelAr: 'قوس القدم', parentId: FEET_ID, svgSlug: 'feet' },
  { id: 'foot.heel', labelEn: 'Heel', labelAr: 'الكعب', parentId: FEET_ID, svgSlug: 'feet' },
]

const FOOT_CHILDREN: AnatomyNode[] = []

for (const side of ['left', 'right'] as const) {
  for (const child of FOOT_CHILDREN_BASE) {
    FOOT_CHILDREN.push({
      ...child,
      id: `${child.id}.${side}` as AnatomyNodeId,
      side,
    })
  }
}

const SVG_BODY_NODES: AnatomyNode[] = [
  { id: HEAD_ID, labelEn: 'Head', labelAr: 'الرأس', svgSlug: 'head', zoomable: 'face', childrenIds: FACE_CHILDREN.map(c => c.id) },
  { id: 'neck', labelEn: 'Neck', labelAr: 'الرقبة', svgSlug: 'neck' },
  { id: 'chest', labelEn: 'Chest', labelAr: 'الصدر', svgSlug: 'chest' },
  { id: 'left-chest', labelEn: 'Left Chest', labelAr: 'الصدر الأيسر', svgSlug: 'chest', side: 'left', parentId: 'chest' },
  { id: 'right-chest', labelEn: 'Right Chest', labelAr: 'الصدر الأيمن', svgSlug: 'chest', side: 'right', parentId: 'chest' },
  { id: 'abs', labelEn: 'Abdominals', labelAr: 'عضلات البطن', svgSlug: 'abs' },
  { id: 'left-abs', labelEn: 'Left Abdominals', labelAr: 'عضلات البطن اليسرى', svgSlug: 'abs', side: 'left', parentId: 'abs' },
  { id: 'right-abs', labelEn: 'Right Abdominals', labelAr: 'عضلات البطن اليمنى', svgSlug: 'abs', side: 'right', parentId: 'abs' },
  { id: 'obliques', labelEn: 'Obliques', labelAr: 'عضلات البطن الجانبية', svgSlug: 'obliques' },
  { id: 'left-oblique', labelEn: 'Left Obliques', labelAr: 'عضلات البطن الجانبية اليسرى', svgSlug: 'obliques', side: 'left', parentId: 'obliques' },
  { id: 'right-oblique', labelEn: 'Right Obliques', labelAr: 'عضلات البطن الجانبية اليمنى', svgSlug: 'obliques', side: 'right', parentId: 'obliques' },
  { id: 'upper-back', labelEn: 'Upper Back', labelAr: 'أعلى الظهر', svgSlug: 'upper-back' },
  { id: 'left-upper-back', labelEn: 'Left Upper Back', labelAr: 'أعلى الظهر الأيسر', svgSlug: 'upper-back', side: 'left', parentId: 'upper-back' },
  { id: 'right-upper-back', labelEn: 'Right Upper Back', labelAr: 'أعلى الظهر الأيمن', svgSlug: 'upper-back', side: 'right', parentId: 'upper-back' },
  { id: 'lower-back', labelEn: 'Lower Back', labelAr: 'أسفل الظهر', svgSlug: 'lower-back' },
  { id: 'left-lower-back', labelEn: 'Left Lower Back', labelAr: 'أسفل الظهر الأيسر', svgSlug: 'lower-back', side: 'left', parentId: 'lower-back' },
  { id: 'right-lower-back', labelEn: 'Right Lower Back', labelAr: 'أسفل الظهر الأيمن', svgSlug: 'lower-back', side: 'right', parentId: 'lower-back' },
  { id: 'trapezius', labelEn: 'Trapezius', labelAr: 'عضلة الترابيس', svgSlug: 'trapezius' },
  { id: 'left-trapezius', labelEn: 'Left Trapezius', labelAr: 'عضلة الترابيس اليسرى', svgSlug: 'trapezius', side: 'left', parentId: 'trapezius' },
  { id: 'right-trapezius', labelEn: 'Right Trapezius', labelAr: 'عضلة الترابيس اليمنى', svgSlug: 'trapezius', side: 'right', parentId: 'trapezius' },
  { id: 'deltoids', labelEn: 'Deltoids', labelAr: 'عضلة الكتف', svgSlug: 'deltoids' },
  { id: 'left-deltoid', labelEn: 'Left Deltoid', labelAr: 'عضلة الكتف اليسرى', svgSlug: 'deltoids', side: 'left', parentId: 'deltoids' },
  { id: 'right-deltoid', labelEn: 'Right Deltoid', labelAr: 'عضلة الكتف اليمنى', svgSlug: 'deltoids', side: 'right', parentId: 'deltoids' },
  { id: 'biceps', labelEn: 'Biceps', labelAr: 'عضلة الذراع الأمامية', svgSlug: 'biceps' },
  { id: 'left-biceps', labelEn: 'Left Biceps', labelAr: 'عضلة الذراع الأمامية اليسرى', svgSlug: 'biceps', side: 'left', parentId: 'biceps' },
  { id: 'right-biceps', labelEn: 'Right Biceps', labelAr: 'عضلة الذراع الأمامية اليمنى', svgSlug: 'biceps', side: 'right', parentId: 'biceps' },
  { id: 'triceps', labelEn: 'Triceps', labelAr: 'عضلة الذراع الخلفية', svgSlug: 'triceps' },
  { id: 'left-triceps', labelEn: 'Left Triceps', labelAr: 'عضلة الذراع الخلفية اليسرى', svgSlug: 'triceps', side: 'left', parentId: 'triceps' },
  { id: 'right-triceps', labelEn: 'Right Triceps', labelAr: 'عضلة الذراع الخلفية اليمنى', svgSlug: 'triceps', side: 'right', parentId: 'triceps' },
  { id: 'forearms', labelEn: 'Forearms', labelAr: 'الساعد', svgSlug: 'forearm' },
  { id: 'left-forearm', labelEn: 'Left Forearm', labelAr: 'الساعد الأيسر', svgSlug: 'forearm', side: 'left', parentId: 'forearms' },
  { id: 'right-forearm', labelEn: 'Right Forearm', labelAr: 'الساعد الأيمن', svgSlug: 'forearm', side: 'right', parentId: 'forearms' },
  { id: HANDS_ID, labelEn: 'Hands', labelAr: 'اليدين', svgSlug: 'hands', zoomable: 'hand', childrenIds: HAND_CHILDREN.map(c => c.id) },
  { id: 'left-hand', labelEn: 'Left Hand', labelAr: 'اليد اليسرى', svgSlug: 'hands', side: 'left', parentId: HANDS_ID },
  { id: 'right-hand', labelEn: 'Right Hand', labelAr: 'اليد اليمنى', svgSlug: 'hands', side: 'right', parentId: HANDS_ID },
  { id: 'gluteal', labelEn: 'Gluteal', labelAr: 'عضلة الأرداف', svgSlug: 'gluteal' },
  { id: 'left-gluteal', labelEn: 'Left Gluteal', labelAr: 'عضلة الأرداف اليسرى', svgSlug: 'gluteal', side: 'left', parentId: 'gluteal' },
  { id: 'right-gluteal', labelEn: 'Right Gluteal', labelAr: 'عضلة الأرداف اليمنى', svgSlug: 'gluteal', side: 'right', parentId: 'gluteal' },
  { id: 'quadriceps', labelEn: 'Quadriceps', labelAr: 'عضلة الفخذ الأمامية', svgSlug: 'quadriceps' },
  { id: 'left-quadriceps', labelEn: 'Left Quadriceps', labelAr: 'عضلة الفخذ الأمامية اليسرى', svgSlug: 'quadriceps', side: 'left', parentId: 'quadriceps' },
  { id: 'right-quadriceps', labelEn: 'Right Quadriceps', labelAr: 'عضلة الفخذ الأمامية اليمنى', svgSlug: 'quadriceps', side: 'right', parentId: 'quadriceps' },
  { id: 'hamstrings', labelEn: 'Hamstrings', labelAr: 'عضلة الفخذ الخلفية', svgSlug: 'hamstring' },
  { id: 'left-hamstring', labelEn: 'Left Hamstring', labelAr: 'عضلة الفخذ الخلفية اليسرى', svgSlug: 'hamstring', side: 'left', parentId: 'hamstrings' },
  { id: 'right-hamstring', labelEn: 'Right Hamstring', labelAr: 'عضلة الفخذ الخلفية اليمنى', svgSlug: 'hamstring', side: 'right', parentId: 'hamstrings' },
  { id: 'adductors', labelEn: 'Adductors', labelAr: 'العضلة المقربة', svgSlug: 'adductors' },
  { id: 'left-adductor', labelEn: 'Left Adductor', labelAr: 'العضلة المقربة اليسرى', svgSlug: 'adductors', side: 'left', parentId: 'adductors' },
  { id: 'right-adductor', labelEn: 'Right Adductor', labelAr: 'العضلة المقربة اليمنى', svgSlug: 'adductors', side: 'right', parentId: 'adductors' },
  { id: 'tibialis', labelEn: 'Tibialis', labelAr: 'عضلة الساق الأمامية', svgSlug: 'tibialis' },
  { id: 'left-tibialis', labelEn: 'Left Tibialis', labelAr: 'عضلة الساق الأمامية اليسرى', svgSlug: 'tibialis', side: 'left', parentId: 'tibialis' },
  { id: 'right-tibialis', labelEn: 'Right Tibialis', labelAr: 'عضلة الساق الأمامية اليمنى', svgSlug: 'tibialis', side: 'right', parentId: 'tibialis' },
  { id: 'calves', labelEn: 'Calves', labelAr: 'عضلات الساق', svgSlug: 'calves' },
  { id: 'left-calf', labelEn: 'Left Calf', labelAr: 'عضلة الساق اليسرى', svgSlug: 'calves', side: 'left', parentId: 'calves' },
  { id: 'right-calf', labelEn: 'Right Calf', labelAr: 'عضلة الساق اليمنى', svgSlug: 'calves', side: 'right', parentId: 'calves' },
  { id: 'knees', labelEn: 'Knees', labelAr: 'الركبة', svgSlug: 'knees' },
  { id: 'left-knee', labelEn: 'Left Knee', labelAr: 'الركبة اليسرى', svgSlug: 'knees', side: 'left', parentId: 'knees' },
  { id: 'right-knee', labelEn: 'Right Knee', labelAr: 'الركبة اليمنى', svgSlug: 'knees', side: 'right', parentId: 'knees' },
  { id: 'ankles', labelEn: 'Ankles', labelAr: 'الكاحل', svgSlug: 'ankles' },
  { id: 'left-ankle', labelEn: 'Left Ankle', labelAr: 'الكاحل الأيسر', svgSlug: 'ankles', side: 'left', parentId: 'ankles' },
  { id: 'right-ankle', labelEn: 'Right Ankle', labelAr: 'الكاحل الأيمن', svgSlug: 'ankles', side: 'right', parentId: 'ankles' },
  { id: FEET_ID, labelEn: 'Feet', labelAr: 'القدمين', svgSlug: 'feet', zoomable: 'foot', childrenIds: FOOT_CHILDREN.map(c => c.id) },
  { id: 'left-foot', labelEn: 'Left Foot', labelAr: 'القدم اليسرى', svgSlug: 'feet', side: 'left', parentId: FEET_ID },
  { id: 'right-foot', labelEn: 'Right Foot', labelAr: 'القدم اليمنى', svgSlug: 'feet', side: 'right', parentId: FEET_ID },
]

const ALL_NODES: AnatomyNode[] = [
  ...SVG_BODY_NODES,
  ...FACE_CHILDREN,
  ...HAND_CHILDREN,
  ...FOOT_CHILDREN,
]

export const ANATOMY_TREE: Record<AnatomyNodeId, AnatomyNode> = {}

for (const node of ALL_NODES) {
  ANATOMY_TREE[node.id] = node
}

export const FACE_CHILD_IDS = FACE_CHILDREN.map(c => c.id)
export const HAND_CHILD_IDS = HAND_CHILDREN.map(c => c.id)
export const FOOT_CHILD_IDS = FOOT_CHILDREN.map(c => c.id)

export const ZOOMABLE_REGIONS: Record<string, ZoomType> = {
  head: 'face',
  'left-hand': 'hand',
  'right-hand': 'hand',
  hands: 'hand',
  'left-foot': 'foot',
  'right-foot': 'foot',
  feet: 'foot',
}
